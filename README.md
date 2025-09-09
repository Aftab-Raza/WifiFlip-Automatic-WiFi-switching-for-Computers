Smart Wi-Fi Switcher
====================

Description:
------------
Smart Wi-Fi Switcher is an automation system that intelligently switches your computer’s Wi-Fi 
between M.Tech, NIT Patna’s college network and your personal hotspot based on browsing activity.

- College Wi-Fi is used for YouTube to save data and access allowed content.
- Personal hotspot is used for other sites to bypass restrictions.
- Eliminates the need for manual Wi-Fi switching.

Features:
---------
- Automatic Wi-Fi switching based on active website
- Chrome extension showing current site and Wi-Fi status
- Real-time notifications for Wi-Fi changes
- Background service support for hands-free operation

Technologies Used:
-----------------
- Python (Flask) – domain tracking and Wi-Fi switching
- Chrome Extension (HTML, CSS, JS) – monitoring tabs and UI
- Windows commands (netsh wlan) – to switch Wi-Fi
- Flask-CORS – enables communication between extension and Python server

Installation & Setup:
--------------------
1. Clone or download the project folder.
2. Run `wifi_switcher.py` using Python.
3. Load the Chrome extension:
   - Go to chrome://extensions/
   - Enable Developer Mode
   - Click Load unpacked → select the extension folder.
4. (Optional) Set Python script to run on startup using Task Scheduler or Windows Startup folder.

How It Works:
-------------
1. Chrome extension monitors the active tab and sends the domain to the Python server.
2. Python server switches Wi-Fi based on the domain:
   - YouTube → College Wi-Fi
   - Other sites → Personal Hotspot
3. Notifications are displayed whenever Wi-Fi changes.

Usage:
------
- Open Chrome and browse normally.
- The extension automatically handles Wi-Fi switching.
- Click the extension icon to see the current active site and connected Wi-Fi.

Author:
-------
Aftab Raza
M.Tech, NIT Patna
