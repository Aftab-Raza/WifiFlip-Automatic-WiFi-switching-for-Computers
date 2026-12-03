# Functional specification

## Setup and controls

List saved Windows profiles and show visibility separately. Require one default and at least one distinct alternate to enable automatic fallback. Allow reordering, disabling automation, returning to default manually, editing rules and opting into launch at sign-in. The Chrome setup button opens the extension listing once published. Display pairing status and a retry action. Without pairing, explain that browser detection and playback protection are unavailable. Desktop rules can operate independently when the user has chosen that mode.

## Decision order

1. Observe the foreground Windows app. For focused Chrome, accept top-level navigation from the active tab. Ignore background reconnects, subresources and unrelated tabs.
2. Respect manual pause. A user-initiated network change suspends automation until the user resumes it. Limit routing decisions to the configured networks.
3. For the configured default profile and exact destination, read the user-pinned rule, then a remembered confirmed block, then unexpired session evidence. A user rule overrides learned evidence. Keep one explicit policy per key: default only, alternate preferred, or automatic.
4. For an unknown destination, select the default if necessary and observe a normal attempt. Cache success. A validated block-page signature on the default can record a block and trigger fallback. A timeout, captive portal, DNS failure or generic HTTP error is inconclusive. Offer **Try hotspot once** and an independent **Remember for this site/app** action. A desktop app opening is not evidence of failure.
5. Before fallback, find a visible selected alternate. In browser-protected mode, request and acknowledge pause for supported playing media. A missing acknowledgement or lost integration stops the automatic handoff. When Chrome is closed, desktop rules proceed. If protection was never enabled, show desktop-only mode.
6. Try visible alternates in priority order, once per decision. Verify the actual profile before reporting success. Offer to reload the affected page after connection. Only retry safe navigations automatically. Leave form submissions, downloads and message resends to the user.
7. Return to the default for a default-only or ordinary foreground destination. Resume only a player wififlip paused in the same document, if the user has not intervened. If autoplay is refused, show **Ready to resume**. If restoration fails, show actual connection and keep protected media paused.
8. If all alternates fail, restore the default when available. If none are visible at the outset, retain the existing connection and show **No selected hotspot available**. Distinguish association success, captive portal, and destination reachability.

## Storage and invalidation

Key observations by default profile identity, destination kind, and normalized hostname or stable Windows application identity. Record actual observed profile alongside the result. An alternate's success never marks a site as working on the default. Proposed session expiry is 30 minutes for success and 60 seconds for an uncertain result. Clear observations on restart, network reconfiguration or user reset. A confirmed or user-pinned persistent entry lasts until removed. Show its source and offer **Forget and retry on default**. Store only the hostname needed for a rule.

## Status example

When Telegram has an alternate rule, a successful switch can show **Connected to My Phone · Telegram rule · Lecture paused**. A failed attempt should identify the attempted profile separately from the currently connected profile.
