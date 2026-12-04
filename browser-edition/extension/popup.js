const el=id=>document.getElementById(id);
const info=text=>{el("message").textContent=text;};
const send=async(type,fields={})=>{
    const result=await chrome.runtime.sendMessage({type,...fields});
    if(result?.error)throw Error(result.error);
    return result;
};
let cfg,net,tab,domain="",order=[],editing=false;
function showView(view){
    for(const link of document.querySelectorAll("nav [data-view]")){
        const selected=link.dataset.view===view;
        el(link.dataset.view).hidden=!selected;
        if(selected)link.setAttribute("aria-current","page");
        else link.removeAttribute("aria-current");
    }
}
for(const link of document.querySelectorAll("nav [data-view]"))
    link.onclick=()=>showView(link.dataset.view);
function drawToggle(){
    el("toggle").setAttribute("aria-checked",String(cfg.enabled));
    el("toggle").title=cfg.enabled?"Pause automatic switching":"Enable automatic switching";
    el("autoStatus").textContent=cfg.enabled?"Enabled":"Paused";
}
function option(select,name,value=name){select.add(new Option(name,value));}
function button(label,action,disabled=false){
    const b=document.createElement("button"); b.textContent=label; b.disabled=disabled; b.onclick=action; return b;
}
function drawRank(){
    const primary=el("primary").value;
    order=order.filter(n=>n!==primary);
    el("alternate").replaceChildren();
    for(const n of net.saved.filter(n=>n!==primary&&!order.includes(n)))option(el("alternate"),n,n);
    el("add").disabled=!el("alternate").length;
    el("rank").replaceChildren();
    order.forEach((name,i)=>{
        const row=document.createElement("li"), title=document.createElement("span");
        title.textContent=(i+1)+". "+name+(net.visible.includes(name)?" · available":" · out of range");
        row.append(title,button("Up",()=>{[order[i-1],order[i]]=[order[i],order[i-1]];drawRank();},!i),
            button("Remove",()=>{order.splice(i,1);drawRank();}));
        el("rank").append(row);
    });
    el("save").disabled=!primary || !order.length;
}
function drawRules(){
    el("scope").textContent=cfg.primary?"Rules for "+cfg.primary:"Save your networks first.";
    const relevant=cfg.rules.filter(r=>r.primary===cfg.primary);
    el("policy").value=relevant.find(r=>r.domain===domain)?.policy || "";
    el("remember").disabled=!cfg.primary||!domain;
    el("savedRules").replaceChildren();
    for(const rule of relevant){
        const row=document.createElement("li"), title=document.createElement("span");
        title.textContent=rule.domain+" · "+(rule.policy==="default"?"Default":"Hotspot");
        row.append(title,button("Forget",()=>saveRule(rule.domain,"").catch(e=>info(e.message))));
        el("savedRules").append(row);
    }
}
async function saveRule(hostname,policy){
    cfg.rules=cfg.rules.filter(r=>r.primary!==cfg.primary||r.domain!==hostname);
    if(policy)cfg.rules.push({primary:cfg.primary,domain:hostname,policy});
    await chrome.storage.local.set({rules:cfg.rules});
    const {observations=[]}=await chrome.storage.session.get("observations");
    await chrome.storage.session.set({observations:observations.filter(o=>o.domain!==hostname||o.primary!==cfg.primary)});
    drawRules();info("Site rule saved.");await send("run");
}
function drawConnection(){
    el("current").textContent=net.current||"Disconnected";
    document.querySelector(".connection").dataset.online=String(Boolean(net.current));
    el("linkStatus").textContent=net.current?"Connected":"Offline";
    setOrbConnected(Boolean(net.current));
    el("role").textContent=!net.current?"":net.current===cfg.primary?"Default Wi-Fi":cfg.alternates.includes(net.current)?"Alternate hotspot":"Windows Wi-Fi profile";
}
async function display(scan=false){
    net=await send(scan?"scan":"status");
    drawConnection();
    if(!editing){
        el("primary").replaceChildren();
        for(const n of new Set([cfg.primary,...net.saved].filter(Boolean)))option(el("primary"),n,n);
        el("primary").value=cfg.primary||net.current||net.saved[0]||"";
        order=[...cfg.alternates];editing=true;
    }
    drawRank();
}
async function init(){
    cfg=await chrome.storage.local.get({primary:"",alternates:[],rules:[],enabled:false});
    [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(/^https?:\/\//.test(tab?.url||""))domain=new URL(tab.url).hostname;
    el("site").textContent=domain||"No website selected";
    el("policyLabel").textContent=domain||"Open a website to set its rule";
    drawToggle();
    el("toggle").disabled=!cfg.primary;
    el("once").disabled=!domain||!cfg.primary;
    showView(cfg.primary?"overview":"settings");
    drawRules();
    info((await chrome.storage.session.get("message")).message || (cfg.primary?(cfg.enabled?"Automatic switching enabled.":"Automatic switching paused."):"Choose a default Wi-Fi and add at least one hotspot."));
    await display();
}
function on(id,action){el(id).onclick=async()=>{try{await action();}catch(e){info(e.message);}};}
on("refresh",async()=>{
    el("refresh").disabled=true;
    info("Scanning nearby Wi-Fi…");
    try {await display(true);info("Wi-Fi networks refreshed.");}
    finally {el("refresh").disabled=false;}
});
el("primary").onchange=drawRank;
on("add",()=>{if(el("alternate").value)order.push(el("alternate").value);drawRank();});
on("save",async()=>{
    if(!order.length||!net.saved.includes(el("primary").value)||order.some(n=>!net.saved.includes(n)))throw Error("Choose saved Windows Wi-Fi profiles.");
    await chrome.storage.local.set({primary:el("primary").value,alternates:order,enabled:true});
    await send("run");window.close();
});
on("toggle",async()=>{
    cfg.enabled=!cfg.enabled;await chrome.storage.local.set({enabled:cfg.enabled});
    drawToggle();
    info(cfg.enabled?"Automation enabled.":"Automation paused.");await send("run");
});
on("remember",()=>saveRule(domain,el("policy").value));
on("once",async()=>{await send("once",{id:tab.id,url:tab.url});info("Checking selected hotspots…");});
chrome.storage.onChanged.addListener((changes,area)=>{
    if(area==="session"&&changes.message){info(changes.message.newValue);display().catch(e=>info(e.message));}
});
function offline(error){
    document.querySelector(".connection").dataset.online="false";
    el("linkStatus").textContent="Unavailable";
    el("current").textContent="Wi-Fi control unavailable";
    el("role").textContent="";
    setOrbConnected(false);
    info(error.message);
}
init().catch(offline);
setInterval(async()=>{
    if(!cfg || document.hidden || el("overview").hidden || el("refresh").disabled)return;
    try{net=await send("status");drawConnection();}catch(error){offline(error);}
},8000);
