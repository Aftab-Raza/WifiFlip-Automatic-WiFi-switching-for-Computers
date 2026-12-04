@echo off
setlocal
if not exist "%~dp0host\wififlip-wlan.exe" goto missing
if not exist "%~dp0host\host.json" goto missing
for %%B in ("Google\Chrome" "BraveSoftware\Brave-Browser") do (
  reg add "HKCU\Software\%%~B\NativeMessagingHosts\org.wififlip.wlan" /ve /t REG_SZ /d "%~dp0host\host.json" /f >nul || goto failed
)
echo Wi-Fi control enabled for your Windows account.
echo In Brave or Chrome, choose Load unpacked and select:
echo %~dp0extension
pause
exit /b 0
:missing
echo Extract the complete Windows package before running setup.
goto end
:failed
echo Windows could not register the Wi-Fi helper.
:end
pause
exit /b 1
