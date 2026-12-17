@echo off
chcp 65001 >nul
node "%~dp0..\src\index.mjs" stop
node "%~dp0..\src\index.mjs" remove
echo.
echo [OK] 已停止后台守护并关闭页面特效！
timeout /t 2 >nul
