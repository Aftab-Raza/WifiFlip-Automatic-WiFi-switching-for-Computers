# Product requirements

## Problem and audience

Students sharing a campus connection may find that a lecture streams normally while another site or desktop application fails. Manually changing networks interrupts work and can leave an entire laptop using a metered hotspot. wififlip should help a student who has no prior list of blocked sites and wants to know why the laptop changed networks.

## First release

| ID | User outcome | Acceptance condition |
| --- | --- | --- |
| P1 | Set up once | Select one saved Windows Wi-Fi profile and rank one or more saved alternates. Two alternates can be reordered. |
| P2 | Keep ordinary browsing on the default | A successful visit to a new site leaves the connection alone. A recognized block on the default can trigger fallback. |
| P3 | Use installed applications | A foreground app such as Telegram or WhatsApp can trigger a user-defined network rule with Chrome closed. |
| P4 | Protect a lecture | A supported playing video pauses before wififlip selects a hotspot. Resume is eligible only after verified return. |
| P5 | Understand network choices | The tray dashboard shows the actual connection, alternate availability, active rule or failure reason, and automation status. |
| P6 | Avoid repeating decisions | Session observations expire. User-pinned site and app rules survive restart and can be edited or deleted. |
| P7 | Install with minimal setup | One Windows installer supplies the desktop components. Optional browser setup opens the published extension listing and verifies pairing. |

## Scope and assumptions

Initial target is Windows 11 x64, a single active Wi-Fi adapter, saved Windows profiles, and Chrome for browser integration. NIT Patna's M.Tech network is an example user choice. Default-first routing also applies to unknown educational sites. Users can explicitly protect streaming destinations. Desktop applications can have individual rules even where their connectivity state cannot be observed. Simultaneous per-app routing, automatic interpretation of every app error, and metered-byte guarantees are outside the first release.

## Validation before implementation commitments

Obtain an example of a real campus block response with identifying information removed before enabling an automatic detector for it. Validate Windows network permission behavior on the target build, and test pause and resume on a real browser player. The acceptance plan records proposed checks and does not report measured results.
