@echo off
chcp 65001 >nul
node "%~dp0..\src\index.mjs" inject
echo.
echo [OK] 已开启平滑打字光标 + 五级水墨流式淡入 + 7 姿态阿库娅小剧场！
timeout /t 2 >nul
