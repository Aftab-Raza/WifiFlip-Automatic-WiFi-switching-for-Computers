from flask import Flask, request
from flask_cors import CORS
import os
import platform

app = Flask(__name__)
CORS(app)

COLLEGE_WIFI = "NITP"
PHONE_WIFI = "Redmi Note 12 Pro 5G"

# Track last connected Wi-Fi & last domain
last_connected = None
last_domain = "--"
wifi_changed = False
previous_wifi = None

def connect_wifi(ssid):
    global last_connected, wifi_changed, previous_wifi
    if last_connected == ssid:
        wifi_changed = False
        return
    previous_wifi = last_connected
    system = platform.system()
    if system == "Windows":
        cmd = f'netsh wlan connect name="{ssid}"'
    elif system == "Linux":
        cmd = f'nmcli dev wifi connect "{ssid}"'
    else:
        return
    result = os.system(cmd)
    if result == 0:
        last_connected = ssid
        wifi_changed = True

@app.route('/update', methods=['POST'])
def update():
    global last_domain
    data = request.get_json()
    domain = data.get("domain", "")
    last_domain = domain
    if "youtube.com" in domain:
        connect_wifi(COLLEGE_WIFI)
    else:
        connect_wifi(PHONE_WIFI)
    return {"status": "ok"}

@app.route('/status', methods=['GET'])
def status():
    return {
        "domain": last_domain,
        "wifi": last_connected or "--",
        "wifi_changed": wifi_changed,
        "previous_wifi": previous_wifi
    }

if __name__ == "__main__":
    print("🚀 Wi-Fi Switcher Server Running on http://127.0.0.1:5000")
    print("💡 Run PowerShell as Administrator")
    app.run(host="127.0.0.1", port=5000)
