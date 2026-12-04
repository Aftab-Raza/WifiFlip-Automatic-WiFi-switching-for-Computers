importScripts("detect.js", "policy.js", "media.js", "navigation.js");
const isWeb = url => /^https?:\/\//i.test(url || "");
const requests = new Map();
const normalPages = new Map();
const defaults = {primary:"", alternates:[], enabled:false, rules:[]};
const config = () => chrome.storage.local.get(defaults);
async function host(type, fields={}) {
    let result;
    try { result = await chrome.runtime.sendNativeMessage("org.wififlip.wlan", {type,...fields}); }
    catch { throw Error("Wi-Fi control is unavailable. Run Enable Wi-Fi control.cmd from the extracted package."); }
    if (result.error) throw Error(result.error);
    return result;
}
async function note(message) {
    await chrome.storage.session.set({message});
    await chrome.action.setTitle({title:"wififlip · " + message});
}
async function activeTab() {
    const win = await chrome.windows.getLastFocused();
    if (!win.focused) return null;
    const [tab] = await chrome.tabs.query({windowId:win.id, active:true});
    const url=tab?.pendingUrl || tab?.url;
    return isWeb(url) ? {...tab,url} : null;
}
async function sameTab(tab) {
    const now = await activeTab();
    return now?.id === tab.id && now.url === tab.url;
}
async function readEvidence(tab) {
    try {
        const [{result}] = await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>
            [document.title,document.querySelector("h1,h2")?.innerText || "",
             (document.body?.innerText || "").slice(0,6000),location.href]});
        return result[3] === tab.url && isNetworkBlock(...result);
    } catch { return null; }
}
async function route(once) {
    const cfg = await config();
    if (!cfg.enabled && !once) return;
    const tab = await activeTab();
    if (!tab || (once && (tab.id !== once.id || tab.url !== once.url))) return;
    const domain = new URL(tab.url).hostname;
    const net = await host("status");
    const load=navigations.get(tab.id);
    const failed=load?.url===tab.url && !!load.reason && net.current===cfg.primary;
    const entry = cfg.rules.find(r=>r.primary===cfg.primary && r.domain===domain);
    const preference = once ? "hotspot" : entry?.policy ||
        ((domain==="youtube.com" || domain.endsWith(".youtube.com")) ? "default" : "");
    const {observations=[]} = await chrome.storage.session.get("observations");
    const recent = observations.filter(o=>Date.now()-o.time<30*60*1000);
    let known = recent.some(o=>o.primary===cfg.primary && o.domain===domain);
    const normal=normalPages.get(tab.id);
    const alreadyChecked=normal?.url===tab.url && normal.primary===cfg.primary && Date.now()-normal.time<60000;
    if (!known && !failed && !preference && !alreadyChecked && net.current===cfg.primary && !tab.pendingUrl) {
        const evidence=await readEvidence(tab);
        if (!await sameTab(tab)) return;
        if (evidence) {
            known=true;
            await chrome.storage.session.set({observations:[...recent.slice(-255),{primary:cfg.primary,domain,time:Date.now()}]});
        } else if (evidence===false) normalPages.set(tab.id,{url:tab.url,primary:cfg.primary,time:Date.now()});
    }
    const {visit} = await chrome.storage.session.get("visit");
    const held = visit?.id===tab.id && visit.domain===domain && visit.primary===cfg.primary && cfg.alternates.includes(net.current);
    const plan=decide(cfg,net,preference, known || held || failed);
    if (!plan.targets) {
        if (net.current===cfg.primary && !known && preference!=="hotspot") await media("resume");
        if (cfg.alternates.includes(net.current) && preference==="default" && !net.visible.includes(cfg.primary)) await media("pause");
        await note(plan.reason);
        return;
    }
    if (!plan.returning) {
        await note(failed ? domain+": "+load.reason+". Preparing hotspot…" : "Pausing browser media before using mobile data…");
        try { await media("pause"); }
        catch { await media("resume"); throw Error("Could not confirm playback protection. Check the extension’s site access."); }
    }
    let lastError="No selected network available.";
    for (const profile of plan.targets) {
        const fresh=await config();
        if (!await sameTab(tab) || (!fresh.enabled && !once) || fresh.primary!==cfg.primary ||
            JSON.stringify(fresh.alternates)!==JSON.stringify(cfg.alternates)) break;
        const before=await host("status");
        // A slow server may have answered while the helper or media checks were running.
        if (!await sameTab(tab) || (failed && !known && preference!=="hotspot" &&
            (navigations.get(tab.id)!==load || !load.reason))) {
            lastError="Page or navigation changed. Cancelled the pending switch.";
            break;
        }
        // A failed association may leave the adapter disconnected. An outside network selection wins.
        if (before.current && before.current!==net.current) break;
        await note("Connecting to " + profile + " for " + domain + "…");
        try {
            await host("connect",{profile,expected:before.current});
        } catch (err) { lastError=err.message; continue; }
        if (plan.returning) {
            await chrome.storage.session.remove("visit");
            await media("resume");
        } else {
            await chrome.storage.session.set({visit:{id:tab.id,domain,primary:cfg.primary}});
            if (await sameTab(tab)) {
                if (failed && navigations.get(tab.id)===load && load.reason)
                    await chrome.tabs.update(tab.id,{url:tab.url});
                else if (requests.get(tab.id)===tab.url && !tab.pendingUrl)
                    await chrome.tabs.reload(tab.id);
            }
        }
        await note("Connected to " + profile + " for " + domain + ".");
        return;
    }
    let after=await host("status");
    if (!plan.returning && !after.current && after.visible.includes(cfg.primary)) {
        try { await host("connect",{profile:cfg.primary,expected:""}); } catch (err) { lastError+=" "+err.message; }
        after=await host("status");
    }
    if (after.current===cfg.primary) await media("resume");
    await note(lastError);
}

let busy=false, pending=false, manual=null;
async function schedule(once=null) {
    if (once) manual=once;
    pending=true;
    if (busy) return;
    busy=true;
    try {
        while (pending) {
            pending=false;
            const selection=manual;
            manual=null;
            try { await route(selection); }
            catch (err) { await note(err.message); }
        }
    } finally { busy=false; }
}
let debounce;
function changed() { clearTimeout(debounce); debounce=setTimeout(()=>schedule(),250); }
const navigations=navigationMonitor(chrome,async load=>{
    const tab=await activeTab();
    if (tab?.id===load.id && tab.url===load.url && navigations.get(load.id)===load && load.reason) await schedule();
},d=>{
    normalPages.delete(d.tabId);
    requests.set(d.tabId,d.method==="GET"?d.url:"");
});
chrome.tabs.onRemoved.addListener(id=>{requests.delete(id);normalPages.delete(id);});
chrome.tabs.onActivated.addListener(changed);
chrome.windows.onFocusChanged.addListener(id=>{if(id>=0)changed();});
chrome.tabs.onUpdated.addListener((id,change,tab)=>{if(tab.active && change.status==="complete")changed();});
chrome.runtime.onStartup.addListener(changed);
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
    if (sender.url!==chrome.runtime.getURL("popup.html")) return false;
    (async()=>{
        if (msg.type==="status" || msg.type==="scan") return host(msg.type);
        if (msg.type==="run") { changed(); return {}; }
        const tab=await activeTab();
        if (!tab || tab.id!==msg.id || tab.url!==msg.url) throw Error("The active page changed. Reopen wififlip.");
        if(msg.type==="once") { void schedule(tab); return {}; }
        throw Error("Unknown action.");
    })().then(reply,err=>reply({error:err.message}));
    return true;
});
