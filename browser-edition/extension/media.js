async function media(command) {
    if (command === "resume" && !(await chrome.storage.session.get("paused")).paused) return;
    if (command === "pause") await chrome.storage.session.set({paused:true});
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
        if (!isWeb(tab.url) || tab.discarded) continue;
        try {
            await chrome.scripting.executeScript({
                target:{tabId:tab.id, allFrames:true}, injectImmediately:true, args:[command], func: action => {
                    globalThis.wififlipPaused ||= new Set();
                    if (action === "pause") {
                        for (const el of document.querySelectorAll("video,audio")) {
                            if (el.paused || el.ended) continue;
                            el.pause();
                            if (!el.paused) throw Error("Playback still active");
                            wififlipPaused.add(el);
                            el.addEventListener("play", () => wififlipPaused.delete(el), {once:true});
                        }
                    } else {
                        for (const el of wififlipPaused) {
                            if (el.isConnected && el.paused) el.play().catch(() => {});
                        }
                        wififlipPaused.clear();
                    }
                }
            });
        } catch (err) {
            const live = await chrome.tabs.get(tab.id).catch(() => null);
            // Browser-generated error pages contain no page-owned player to pause.
            const silentErrorPage = !live?.audible && /error page|chrome-error:\/\//i.test(err.message);
            if (command === "pause" && live && !silentErrorPage) throw err;
        }
    }
    if (command === "resume") await chrome.storage.session.remove("paused");
}

