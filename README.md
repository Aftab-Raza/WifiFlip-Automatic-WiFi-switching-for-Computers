# wififlip

wififlip is a planned Windows tray app for people who have campus Wi-Fi and a limited mobile data allowance. A student can keep a lecture on campus Wi-Fi, temporarily use a saved phone hotspot for Telegram, and return to the lecture once campus Wi-Fi reconnects.

**Project stage:** requirements and design. The installer and Chrome extension are planned deliverables. This repository currently contains the specification.

## Start here

| Document | What it answers |
| --- | --- |
| [Product requirements](docs/PRD.md) | Who uses wififlip, what problem does it solve, and what belongs in the first release? |
| [Functional specification](docs/FSD.md) | What triggers a switch, which rule wins, and what happens on failure? |
| [User flows](docs/user-flows.md) | How does a student set up wififlip and move between a lecture and a messaging app? |
| [System architecture](docs/architecture.md) | Which component owns each decision, and where does the data live? |
| [Non-functional requirements](docs/non-functional-requirements.md) | What reliability, privacy, usability, and performance targets should the release meet? |
| [Acceptance tests](docs/acceptance-tests.md) | How will the team verify the design on a Windows laptop? |

The proposed implementation uses C++ and Qt for Windows, SQLite for local settings and rules, and a TypeScript Chrome extension for browser activity and video controls. Wi-Fi selection affects the whole laptop. Pausing a player reduces playback activity but buffered downloads and other apps can still consume hotspot data.
