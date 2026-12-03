# Non-functional requirements

These are proposed release targets. Timing windows are engineering assumptions to validate on a representative student laptop.

| ID | Quality | Acceptance target and measurement |
| --- | --- | --- |
| N1 | Responsiveness | In 30 local trials, update the tray within one second of a Windows association notification in at least 29 trials. Measure from notification to visible status. Measure actual connection time separately. |
| N2 | Stability | During 20 rapid focus changes, allow at most one in-flight WLAN request per adapter. The final stable foreground app determines the eventual policy. |
| N3 | Bounded recovery | Initial target of 15 seconds per connection attempt. Attempt each available alternate once per decision. Stop and report the actual connection when the list is exhausted. |
| N4 | Privacy | Inspect local storage and diagnostics after a browsing session. Exclude full URLs, page bodies, message content, passwords and browsing telemetry. Offer deletion of saved rules. |
| N5 | Permissions | Everyday operation runs as the signed-in user. Reject malformed, stale and untrusted control messages. Give actionable status when Windows or Chrome access is denied. |
| N6 | Usability | On a clean Windows 11 x64 machine, complete setup from the installer with two saved profiles and no developer tools. All setup controls support keyboard navigation and each status has a text label. |
| N7 | Playback safety | Across 20 supported-player handoffs, zero wififlip-initiated hotspot connections before pause acknowledgement in protected mode. Zero automatic resumes on an unverified default. |
| N8 | Offline operation | With cloud access unavailable, local settings, cached rules, Wi-Fi visibility and the tray remain usable where OS permissions allow. Initial extension download requires internet access. |
| N9 | Resource use | On a reference laptop, target average idle desktop-process CPU below 1% over ten minutes with no focus changes. Record hardware, OS build and measurement tool. |
