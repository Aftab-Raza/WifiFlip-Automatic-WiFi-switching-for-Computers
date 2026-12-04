# wififlip browser edition

Control campus Wi-Fi and ranked hotspots from the wififlip toolbar popup in Brave or Chrome on Windows x64. Automation runs while the browser is open. The browser starts a small native helper to read Windows WLAN state or perform a requested switch, then the helper exits. There is no tray window, Flask service, or administrative installation.

## First use

1. Extract the entire package to a permanent folder. Exit older wififlip tray programs and remove the older unpacked extension from the browser you use. Both versions use the same extension ID.
2. Double-click **Enable Wi-Fi control.cmd** once. This registers the adjacent helper for your Windows account in Brave and Chrome. If you move the package later, run setup from the new location.
3. Open `brave://extensions` or `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the package's **extension** folder. Pin wififlip to the toolbar.
4. Open its popup. Under **Network preferences**, select the default Wi-Fi and add at least one hotspot. Use **Up** to change priority. Click **Save and enable**. The popup closes and the browser handles subsequent foreground navigation. Windows must have saved the networks first. Open **Refresh** to rescan after turning on the hotspot.

## During browsing

Ordinary sites and YouTube prefer the default. A recognized network block on the default selects the first visible ranked hotspot and tries the next one if the connection fails. The popup reports the actual connected profile and last outcome. With no available hotspot, the browser stays on the default. If Windows is connected to an unrelated profile, automation waits for one of your configured networks.

When a foreground GET navigation hits a DNS or connection error, receives HTTP 502/503/504, or waits four seconds without response headers, wififlip automatically tries the ranked hotspots. A slow response can trigger mobile data use. Windows connection time is additional. Temporary failures do not create permanent rules. For an unrecognized block page that loads normally, **Try hotspot for this visit** remains available. To remember a decision across browser restarts, open **Site rules**, choose **Use hotspot** or **Use default Wi-Fi**, and save. **Forget** removes a saved rule. Rules apply to the exact hostname and selected default network. Recognized blocks are also cached in the browser session for up to 30 minutes. Detection currently uses supported filter headings and administrator-block messages. If the server itself is down, both networks can fail. A redirect exposes the displayed hostname, so verify it before saving a rule.

The extension attempts to pause accessible HTML video and audio before an automatic hotspot handoff. Only media it paused becomes eligible for resume after verified return. Browser playback policies may require pressing Play. Opening another ordinary site returns to the default. A successful handoff can reload a known GET request. Unknown request methods and form submissions are left to the user.

A Wi-Fi change affects the entire laptop. Buffering, other apps and tabs in other browser profiles can still consume data. Desktop applications such as Telegram cannot trigger a browser-only rule. The browser edition supports web versions of those applications. Use one configured browser profile at a time.

## Local data and removal

Profiles and pinned rules stay in browser local storage. Temporary block observations and the last routing status stay in session storage. Page text used for detection stays on the device. The helper receives Wi-Fi profile names and the expected connection. Windows manages credentials.

To remove the edition, remove the extension and run **Remove Wi-Fi control.cmd** from the registered package before deleting it.

## Build and verify

The CMake project uses Qt 6 Core, a Windows x64 C++ toolchain, and the existing WLAN implementation in the repository's src folder. Configure CMake with this folder as the source and the Qt MSVC kit in CMAKE_PREFIX_PATH. Build the Release target wififlip-wlan. Place the executable, host.json, Qt6Core.dll and the applicable MSVC runtime in a host subfolder beside the extension and setup scripts. Run `node --test tests.cjs` from this source folder to check routing decisions and the service worker with simulated networks.
