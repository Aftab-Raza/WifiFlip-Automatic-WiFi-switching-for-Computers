// Only top-level HTTP(S) navigations reach these listeners.
const responseDeadlineMs = 4000;
const transportFailures = new Set([
    "net::ERR_NAME_NOT_RESOLVED", "net::ERR_DNS_TIMED_OUT", "net::ERR_TIMED_OUT",
    "net::ERR_CONNECTION_TIMED_OUT", "net::ERR_CONNECTION_REFUSED", "net::ERR_CONNECTION_RESET",
    "net::ERR_CONNECTION_CLOSED", "net::ERR_ADDRESS_UNREACHABLE", "net::ERR_EMPTY_RESPONSE",
    "net::ERR_CONNECTION_FAILED", "net::ERR_INTERNET_DISCONNECTED"
]);

function navigationMonitor(api, onFailure, onStart) {
    const loads = new Map();
    const filter = {urls:["http://*/*","https://*/*"],types:["main_frame"]};
    function forget(id) {
        clearTimeout(loads.get(id)?.timer);
        loads.delete(id);
    }
    function signal(load, reason) {
        if (!load.reason) {
            load.reason=reason;
            onFailure(load);
        }
    }
    function match(d) {
        const load=loads.get(d.tabId);
        return load?.requestId===d.requestId && load.url===d.url ? load : null;
    }
    api.webRequest.onBeforeRequest.addListener(d=>{
        forget(d.tabId);
        onStart(d);
        if (d.method!=="GET" || d.tabId<0) return;
        const load={id:d.tabId,requestId:d.requestId,url:d.url,reason:""};
        loads.set(d.tabId,load);
        load.timer=setTimeout(()=>signal(load,"No response headers after four seconds"),responseDeadlineMs);
    },filter);
    api.webRequest.onHeadersReceived.addListener(d=>{
        const load=match(d);
        if (!load) return;
        clearTimeout(load.timer);
        if ([502,503,504].includes(d.statusCode)) signal(load,"HTTP "+d.statusCode);
        else load.reason="";
    },filter);
    api.webRequest.onBeforeRedirect.addListener(d=>{if(match(d)) forget(d.tabId);},filter);
    api.webRequest.onCompleted.addListener(d=>{
        const load=match(d);
        if (!load) return;
        clearTimeout(load.timer);
        if (![502,503,504].includes(d.statusCode)) forget(d.tabId);
    },filter);
    api.webRequest.onErrorOccurred.addListener(d=>{
        let load=match(d);
        // The worker can wake for the terminal event after losing its in-memory request map.
        if (!load && !loads.has(d.tabId) && d.method==="GET" && d.tabId>=0) {
            load={id:d.tabId,requestId:d.requestId,url:d.url,reason:""};
            loads.set(d.tabId,load);
        }
        if (!load) return;
        clearTimeout(load.timer);
        if (transportFailures.has(d.error)) signal(load,d.error.replace("net::ERR_","").replaceAll("_"," ").toLowerCase());
        else forget(d.tabId);
    },filter);
    api.tabs.onRemoved.addListener(forget);
    return {get:id=>loads.get(id)};
}
if (typeof module!=="undefined") module.exports=navigationMonitor;
