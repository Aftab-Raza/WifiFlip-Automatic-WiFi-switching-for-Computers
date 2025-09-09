let lastWifi = "";
let lastDomain = "";

async function checkStatus() {
    try {
        const response = await fetch("http://127.0.0.1:5000/status");
        const data = await response.json();

        // Show notification if Wi-Fi changed
        if (data.wifi && data.wifi !== lastWifi) {
            chrome.notifications.create({
                type: "basic",
                iconUrl: "icon.png",
                title: "Wi-Fi Changed!",
                message: `Wi-Fi changed from "${lastWifi || 'None'}" to "${data.wifi}"`
            });
            lastWifi = data.wifi;
        }

        lastDomain = data.domain;

    } catch (err) {
        console.log("Server not reachable:", err);
    }
}

// Poll every 2 seconds
setInterval(checkStatus, 2000);

// Also detect active tab changes to send domain to Python
chrome.tabs.onActivated.addListener(() => {
    chrome.tabs.query({active: true, lastFocusedWindow: true}, tabs => {
        if (tabs[0]) {
            try {
                let url = new URL(tabs[0].url);
                let domain = url.hostname;

                if (domain !== lastDomain) {
                    lastDomain = domain;
                    fetch("http://127.0.0.1:5000/update", {
                        method: "POST",
                        headers: {"Content-Type": "application/json"},
                        body: JSON.stringify({domain: domain})
                    }).catch(err => console.log("Server not running:", err));
                }
            } catch (e) {
                console.log("Invalid tab URL:", e);
            }
        }
    });
});
