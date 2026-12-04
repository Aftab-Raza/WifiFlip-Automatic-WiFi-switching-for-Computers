# wififlip

**Current product:** [wififlip browser edition](browser-edition/README.md). Use its toolbar popup in Brave or Chrome for network selection, site rules and switching status. The desktop prototype documented below is the earlier implementation.

wififlip is a planned Windows tray app for people who have campus Wi-Fi and a limited mobile data allowance. A student can keep a lecture on campus Wi-Fi, temporarily use a saved phone hotspot for Telegram, and return to the lecture once campus Wi-Fi reconnects.

**Current milestone:** a Windows x64 tray app with Brave and Chrome integration for recognized network block pages. It remembers your default and ranked hotspots in SQLite. Desktop app rules and an installer are future milestones.

## Try the desktop app

1. Extract the whole package into a folder you intend to keep, then open `wififlip.exe`. First connect to each intended network once through Windows so it has a saved profile.
2. Select your default Wi-Fi and check one or more hotspots. Use **Move up** and **Move down** to rank them.
3. Click **Connect Brave or Chrome**, open `brave://extensions` or `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and paste the copied folder path. This preview ships its extension inside the package. Opening a web tab should make the setup screen report contact from Chrome.
4. Click **Save and run in background**. The window hides and the tray icon stays active. Click the icon to edit settings. Right-click for manual switching or **Quit wififlip**. Closing Chrome leaves the desktop process available.

With the configured default connected, the extension checks the focused browser page after navigation or a focus change. It recognizes a block heading accompanied by supported filter branding or an explicit administrator-block message. Timeouts and ordinary website errors are inconclusive. For an unfamiliar block page, click the wififlip extension action to request the hotspot for that site. Recognized hosts are remembered for the running session. A filter redirect may expose only the filter's hostname.

Before automatic fallback the extension pauses accessible HTML audio and video. A verified hotspot switch can reload a known GET navigation. A POST or an unknown request method requires user action. An ordinary foreground site requests a return to the default when Windows is already on a saved alternate, including after startup. Choosing **Use hotspot** from the tray keeps the manual override until you return to default or save your choices. Supported media paused by wififlip becomes eligible to resume once Windows confirms the default connection. Other apps and buffering can still use mobile data.

## Build from source

Use Windows with an x64 Visual Studio C++ toolchain, Windows SDK, CMake, and an x64 Qt 6 MSVC kit with Widgets, SQL and the SQLite plugin. In PowerShell from the repository root, replace the example Qt path with your kit directory.

```powershell
$qt = 'C:\Qt\6.8.3\msvc2022_64'
$env:Path = "$qt\bin;$env:Path"
cmake -S . -B build -A x64 "-DCMAKE_PREFIX_PATH=$qt"
cmake --build build --config Release
ctest --test-dir build -C Release --output-on-failure
New-Item -ItemType Directory -Force dist/wififlip | Out-Null
Copy-Item build/Release/wififlip.exe dist/wififlip/
Copy-Item build/Release/wififlip-host.exe,build/Release/browser-host.json dist/wififlip/
Copy-Item build/Release/extension dist/wififlip/ -Recurse -Force
& "$qt\bin\windeployqt.exe" --release dist/wififlip/wififlip.exe
```

Run `node --test tests/browser.test.cjs` for the extension checks. For a hardware check, save the networks, turn the phone hotspot off, and open a supported block page on the default network. Check the tray notification. Turn the hotspot on, refresh available networks, and revisit the page. Compare the active network with Windows Quick Settings and open an ordinary site to check the return to default.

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
