# System architecture

One per-user desktop process owns switching. The Qt settings window can close while its tray process continues handling app focus and network changes.

```mermaid
flowchart TD
 subgraph Chrome
 T[Active tab and supported players] <--> X[Extension service worker]
 end
 subgraph Windows
 X <-->|Native Messaging| H[Bundled native host]
 H <-->|Per-user IPC| C[C++ switch coordinator]
 U[Qt settings and tray] <--> C
 F[Foreground window monitor] --> C
 C <--> S[Session observations in memory]
 C <--> R[SQLite profiles and rules]
 C <--> W[WLAN controller]
 W <--> O[Windows Wi-Fi profiles and adapter]
 end
```

## Component contracts

| Boundary | Data and responsibility |
| --- | --- |
| Browser to coordinator | Send normalized top-level hostname, tab/document token, focus and classified navigation outcome. Host accepts the registered extension ID. Validate message type, size and fields. Page scripts have no network-switch command. |
| Coordinator to browser | Send pause or eligible resume with an operation ID. Return affected player tokens and acknowledgement. A stale acknowledgement cannot unlock a later switch. |
| Foreground monitor | Resolve foreground window to a stable application identity. An update changes the desired destination. It does not directly switch networks. |
| WLAN controller | Enumerate available saved profiles, request connection, receive completion and query actual association. Report permission denial, unavailable adapter and timeout as separate outcomes. |
| Storage | Keep profile roles, alternate order, settings and persistent rules in a per-user SQLite file. Store updates transactionally. Keep session observations and playback tokens in memory. Windows retains network credentials. |

## Coordination and recovery

Serialize connection attempts per adapter. Coalesce brief focus changes and recheck the latest intent before starting each handoff. If focus changes during a connection request, reconcile the actual profile after completion and apply the newest stable intent. Associate every callback with an operation ID. On restart or wake, read the actual connection before acting and discard old media tokens. On a detected manual switch, surface paused automation. With the default unavailable, never automatically resume a protected lecture on the alternate.

## Distribution

Package the C++ desktop executable, Qt dependencies and native host together in wififlip-Setup.exe. The installer registers the host for the intended Chrome extension. Chrome handles separate user approval of that extension. The released app should expose browser pairing status, optional start at sign-in, and an uninstall path.

Platform references: [Windows Native Wi-Fi](https://learn.microsoft.com/en-us/windows/win32/nativewifi/portal) and [Chrome Native Messaging](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging).
