@echo off
setlocal
for %%B in ("Google\Chrome" "BraveSoftware\Brave-Browser") do (
  reg query "HKCU\Software\%%~B\NativeMessagingHosts\org.wififlip.wlan" /ve 2>nul | findstr /i /l /c:"%~dp0host\host.json" >nul && reg delete "HKCU\Software\%%~B\NativeMessagingHosts\org.wififlip.wlan" /f >nul
)
echo Finished checking Wi-Fi helper registration for this folder.
pause
