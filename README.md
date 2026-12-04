# wififlip

## The college Wi-Fi problem

A student can stream a lecture on campus Wi-Fi, then click a link to a coding resource and find that the page never loads. Switching the laptop to a phone hotspot may get the resource working. The easy part to forget is switching back. The next hour of lecture video can then come out of the student's mobile data allowance.

**wififlip** is a Brave and Chrome extension for Windows x64 that automates those two decisions. You choose a default Wi-Fi network and rank your alternate networks. The extension uses the active browser tab to decide when to try a hotspot and when to return to the default. You can use any saved Windows Wi-Fi profile. A college network and a phone hotspot are the typical pair.

## Why choose wififlip over a VPN?

The choice depends on what you need from the connection.

| What you need | Which tool fits |
| --- | --- |
| Reach a private university service that requires the campus VPN | Use the university VPN. It provides the tunnel and access that service expects. |
| Encrypt traffic between your laptop and a VPN gateway | Use a VPN. Traffic still travels over the laptop's current internet connection to reach the gateway. |
| Use your own mobile connection when a public website fails on college Wi-Fi, then return to college Wi-Fi for streaming | Use wififlip. It changes the Windows Wi-Fi connection and can select a different internet provider through your hotspot. |

For a student with limited mobile data, the practical benefit is the **automatic return to campus Wi-Fi**. A VPN may help with some routing problems, but its tunnel still needs a working path to the VPN gateway. A phone hotspot gives the laptop a second path. wififlip itself provides no VPN tunnel or IP anonymity.

## How the extension works

1. **Start on the default network.** For example, select **M.Tech** as the default and put your phone first in the hotspot list. Ordinary browsing and YouTube prefer the default.
2. **Watch the page you opened.** A recognized network block page can trigger fallback. For an ordinary page request (HTTP GET), the extension also reacts to supported DNS and connection errors, HTTP 502, 503 or 504, or **four seconds without response headers**. That timer measures the wait for the server to begin responding. A slow server can trigger a switch even when the college allows the site.
3. **Try an available hotspot.** Before switching, wififlip attempts to pause supported browser audio and video. Its on-demand Windows helper tries visible hotspots in your chosen order and verifies the actual connection. Once connected, the extension can retry the active GET request. Wi-Fi connection time is additional. Form submissions are left to the user so a payment or message is not sent twice.
4. **Return to the default.** When you move to an ordinary site or back to your lecture, wififlip requests the default network. After Windows confirms the connection, media that wififlip paused becomes eligible to resume. If no selected hotspot is available when fallback is needed, the laptop stays on the default and the popup shows the reason.

**The active tab triggers a laptop-wide switch.** Downloads, other applications, and media buffering can still use hotspot data. A website outage can affect both networks. The browser edition responds to sites such as Telegram Web and WhatsApp Web. Opening their standalone desktop apps does not trigger a rule.

## Set it up

1. Connect to each intended network once through Windows so its Wi-Fi profile is saved.
2. Extract the Windows x64 package to a folder you intend to keep. Run **Enable Wi-Fi control.cmd** once to register the helper for your account. The browser launches it on demand.
3. Open `brave://extensions` or `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the package's **extension** folder.
4. Open **wififlip → Networks**, select a default Wi-Fi, add one or more hotspots in priority order, and click **Save and enable**.

If you cloned the source repository, build and package the Windows helper before registering it. [Browser-edition build and setup instructions](browser-edition/README.md)

## Everyday controls

| Popup view | What you can do |
| --- | --- |
| **Overview** | See the connected Wi-Fi, active site and last switching result. The rotating sphere indicates a Wi-Fi connection. The separate switch shows whether automation is enabled. Choose **Try hotspot for this visit** for a block page the extension did not recognize. |
| **Networks** | Change the default, reorder hotspots, or refresh the network list after turning on your phone hotspot. |
| **Site rules** | Pin an exact hostname to **Use hotspot** or **Use default Wi-Fi** for the selected default network. Use **Forget** to remove the rule. |

Saved choices and pinned rules stay in local browser storage. Recognized blocks are remembered for up to 30 minutes in the browser session. A temporary connection failure does not create a permanent rule. Page text used for block detection stays on the device, and Windows manages the Wi-Fi passwords.

The current implementation is in the [browser edition](browser-edition/). The [original design documents](docs/) describe the earlier desktop prototype and the project's initial requirements.
