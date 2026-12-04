const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");
const decide=require("./extension/policy.js");
const detect=require("./extension/detect.js");
const navigationMonitor=require("./extension/navigation.js");
const cfg={primary:"Campus",alternates:["Phone","Backup"],enabled:true,rules:[]};
const net={current:"Campus",visible:["Campus","Backup","Phone"]};
test("default-first routing and ranked fallback",()=>{
    assert.equal(decide(cfg,net,"",false).targets,undefined);
    assert.deepEqual(decide(cfg,net,"",true).targets,["Phone","Backup"]);
    assert.deepEqual(decide(cfg,{...net,visible:["Backup"]},"hotspot",false).targets,["Backup"]);
    assert.match(decide(cfg,{...net,visible:[]},"",true).reason,/No selected/);
    assert.deepEqual(decide(cfg,{...net,current:"Phone"},"",false).targets,["Campus"]);
    assert.equal(decide(cfg,net,"default",true).targets,undefined);
    assert.equal(decide(cfg,{...net,current:"Other"},"hotspot",true).targets,undefined);
});
test("recognizes explicit block evidence and leaves an ordinary denial alone",()=>{
    assert.ok(detect("Web Page Blocked","","FortiGuard"));
    assert.ok(!detect("Access denied","","Please sign in"));
});
async function simulate({blocked=true,available=true,focused=true,failFirst=false,method="GET",rules=[],session={},enabled=true,failure="",recovers=false}={}) {
    const events=[],local={...cfg,enabled,rules},tab={id:1,url:"https://example.test/"};
    let current="Campus";
    const store=data=>({get:async q=>typeof q==="object"?{...q,...data}:{[q]:data[q]},
        set:async updates=>Object.assign(data,updates),remove:async key=>delete data[key]});
    const event={addListener(){}};
    const chrome={windows:{getLastFocused:async()=>({focused,id:2}),onFocusChanged:event},
        tabs:{query:async()=>[tab],reload:async()=>events.push("reload"),update:async()=>events.push("retry GET"),onRemoved:event,onActivated:event,onUpdated:event},
        webRequest:{onBeforeRequest:event},action:{setTitle:async()=>{}},storage:{local:store(local),session:store(session)},
        scripting:{executeScript:async()=>{events.push("classify");return [{result:[blocked?"Web Page Blocked":"Lecture","","FortiGuard",tab.url]}]}},
        runtime:{onMessage:event,onStartup:event,sendNativeMessage:async(_,msg)=>{
            if(msg.type==="status")return {current,visible:available?net.visible:["Campus"],saved:net.visible};
            events.push(msg.profile);
            if(msg.expected!==current)throw Error("Stale switch");
            if(failFirst&&msg.profile==="Phone")return {error:"association failed"};
            current=msg.profile;return {current};
        }}};
    const load={id:tab.id,url:tab.url,reason:failure};
    const ctx=vm.createContext({chrome,URL,decide,isNetworkBlock:detect,importScripts(){},setTimeout,clearTimeout,
        navigationMonitor:()=>({get:()=>load}),
        media:async action=>{events.push(action);if(recovers)load.reason="";}});
    vm.runInContext(fs.readFileSync(path.join(__dirname,"extension/worker.js"),"utf8"),ctx);
    if(method==="GET")vm.runInContext('requests.set(1,"https://example.test/")',ctx);
    await vm.runInContext("route(null)",ctx);
    return {events,current,session};
}
test("pauses before switching, falls through failed hotspot and verifies before reload",async()=>{
    const {events,current}=await simulate({failFirst:true});
    assert.deepEqual(events,["classify","pause","Phone","Backup","reload"]);assert.equal(current,"Backup");
});
test("no hotspot, paused automation and unfocused window do not switch",async()=>{
    assert.match((await simulate({available:false})).session.message,/No selected/);
    assert.deepEqual((await simulate({focused:false})).events,[]);
    assert.deepEqual((await simulate({enabled:false})).events,[]);
});
test("session cache and persistent site preference skip page inspection; POST is never replayed",async()=>{
    const first=await simulate();
    const cached=await simulate({session:first.session,method:"POST"});
    assert.deepEqual(cached.events,["pause","Phone"]);
    const forced=await simulate({rules:[{primary:"Campus",domain:"example.test",policy:"default"}]});
    assert.equal(forced.current,"Campus");assert.ok(!forced.events.includes("classify"));
});

test("transport failure retries the GET automatically but never overrides a default-only rule",async()=>{
    const auto=await simulate({blocked:false,failure:"connection reset"});
    assert.deepEqual(auto.events,["pause","Phone","retry GET"]);
    assert.equal(auto.session.observations,undefined);
    const recovered=await simulate({failure:"no headers",recovers:true});
    assert.deepEqual(recovered.events,["pause","resume"]);
    const protectedSite=await simulate({failure:"no headers",rules:[{primary:"Campus",domain:"example.test",policy:"default"}]});
    assert.equal(protectedSite.current,"Campus");
});

test("browser events arm a deadline only for GET navigation and cancel it on headers, redirect or abandonment",()=>{
    const listeners={},alerts=[],timers=new Map();
    const event=name=>({addListener:(fn,filter)=>{listeners[name]=fn;if(filter)assert.deepEqual([...filter.types],["main_frame"]);}});
    const api={webRequest:{},tabs:{onRemoved:event("closed")}};
    for(const name of ["onBeforeRequest","onHeadersReceived","onBeforeRedirect","onCompleted","onErrorOccurred"])
        api.webRequest[name]=event(name);
    const ctx=vm.createContext({api,alert:load=>alerts.push(load.reason),clearTimeout:id=>timers.delete(id),
        setTimeout:(fn,ms)=>{assert.equal(ms,4000);const id=Symbol();timers.set(id,fn);return id;}});
    vm.runInContext(fs.readFileSync(path.join(__dirname,"extension/navigation.js"),"utf8"),ctx);
    const monitor=vm.runInContext("navigationMonitor(api,alert,()=>{})",ctx);
    const d={tabId:1,url:"https://example.test/",requestId:"1",method:"GET"};
    listeners.onBeforeRequest(d);
    [...timers.values()][0]();
    assert.match(alerts[0],/four seconds/);
    listeners.onHeadersReceived({...d,statusCode:200});
    assert.equal(monitor.get(1).reason,"");
    listeners.onCompleted({...d,statusCode:200});
    for(const error of ["net::ERR_ABORTED","net::ERR_BLOCKED_BY_CLIENT","net::ERR_CERT_AUTHORITY_INVALID"]) {
        listeners.onBeforeRequest(d);listeners.onErrorOccurred({...d,error});assert.equal(monitor.get(1),undefined);
    }
    listeners.onBeforeRequest({...d,method:"POST"});assert.equal(timers.size,0);
    listeners.onErrorOccurred({...d,method:"POST",error:"net::ERR_TIMED_OUT"});
    assert.equal(alerts.length,1);
    listeners.onBeforeRequest(d);listeners.onBeforeRedirect(d);assert.equal(timers.size,0);
    listeners.onBeforeRequest(d);listeners.onErrorOccurred({...d,error:"net::ERR_NAME_NOT_RESOLVED"});
    assert.match(alerts.at(-1),/name not resolved/);
    listeners.onBeforeRequest(d);listeners.onHeadersReceived({...d,statusCode:504});
    assert.equal(alerts.at(-1),"HTTP 504");
    listeners.onBeforeRequest(d);listeners.closed(1);assert.equal(timers.size,0);
});
