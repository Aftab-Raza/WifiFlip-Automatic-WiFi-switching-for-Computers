# Acceptance tests

Status: planned. Use a Windows 11 laptop, one adapter, two saved alternates, a default Wi-Fi, Chrome with a supported video, and Telegram or WhatsApp. Use a controlled block-page fixture for repeatability and separately validate a real campus signature before enabling it. Record OS build, extension pairing state, initial and final profiles, status text and pass/fail.

| Test | Action | Expected result |
| --- | --- | --- |
| A1 · Setup | Install on a clean account, rank two alternates, skip Chrome, close the settings window. | Tray remains available, ranks survive restart, desktop mode is clearly labeled. |
| A2 · Pairing | Use Add to Chrome, complete pairing, then interrupt the bridge during a protected handoff. | Paired state appears only after handshake. Lost acknowledgement keeps the current connection. |
| A3 · Default browsing | Open an unfamiliar working educational site and revisit it within the session window. | Remain on default. Reuse the cached result without an extra availability check. |
| A4 · Block classification | Load a recognized block fixture, then separately simulate a timeout and a captive portal. | Only the recognized signature produces an automatic persistent block. Uncertain results offer a one-time choice. |
| A5 · App rule | Open Telegram on default with an alternate rule. Repeat with Chrome closed. | Foreground rule triggers. A background reconnect alone never triggers. |
| A6 · Lecture | Play a lecture, open the ruled app, then return to the lecture. Also repeat with the lecture initially paused. | Playing lecture pauses before fallback and can resume after verified return. An initially paused lecture stays paused. |
| A7 · Missing hotspot | Turn both alternates off. Then repeat with only the second visible. | Report unavailable and retain default in the first run. Choose the second in the next. |
| A8 · Failed association | Make the first visible alternate fail authentication. Fail the second too on a separate run. | Try each once. Show verified connection and restore default when available. |
| A9 · Default lost | Disable default while on hotspot and return to the lecture. | Show actual network and default unavailable. Keep protected video paused. |
| A10 · Rule scope | Pin a domain on campus, restart, move to a different default profile, then delete the original rule. | Pin survives restart, never leaks to the other profile, and deletion restores normal evaluation. |
| A11 · Races and recovery | Switch focus rapidly, manually select Wi-Fi, then restart the app. | See one active handoff at most. Manual selection suspends automation. Startup reads actual Wi-Fi. |
| A12 · Retry safety | Trigger fallback during a form submission or outgoing message. | wififlip never duplicates the submission or message. |
| A13 · Distribution | Uninstall the desktop app after enabling startup and Chrome integration. | Startup and native host registrations are removed. Existing Windows profiles remain usable. |

Run the numeric, privacy and keyboard checks in the [non-functional requirements](non-functional-requirements.md) alongside these scenarios.
