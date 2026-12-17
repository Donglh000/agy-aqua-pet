@echo off
chcp 65001 >nul
wscript.exe "%~dp0silent-watch.vbs"
echo [OK] 已静默启动后台守护（无黑框，每 3 秒自动检测 Antigravity）。
timeout /t 2 >nul
