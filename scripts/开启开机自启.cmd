@echo off
chcp 65001 >nul
set "STARTUP_VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\agy-aqua-pet-autostart.vbs"
> "%STARTUP_VBS%" echo Set WshShell = CreateObject("WScript.Shell")
>> "%STARTUP_VBS%" echo WshShell.Run "wscript.exe ""%~dp0silent-watch.vbs""", 0, False
wscript.exe "%~dp0silent-watch.vbs"
echo [OK] 已开启 Windows 开机自启并静默启动后台守护！以后打开 Antigravity 3 秒内自动生效。
pause
