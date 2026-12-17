@echo off
chcp 65001 >nul
set "STARTUP_VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\agy-aqua-pet-autostart.vbs"
if exist "%STARTUP_VBS%" del /F /Q "%STARTUP_VBS%"
node "%~dp0..\src\index.mjs" stop
echo [OK] 已取消开机自启并停止后台守护。
pause
