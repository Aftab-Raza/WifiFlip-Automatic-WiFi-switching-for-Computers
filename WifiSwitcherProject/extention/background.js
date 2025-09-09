let lastDomain = "";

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
