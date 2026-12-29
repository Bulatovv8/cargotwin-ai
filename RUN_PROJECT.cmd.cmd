@echo off
setlocal
set "CARGOTWIN_PROJECT=%~dp0"
if not exist "%CARGOTWIN_PROJECT%flows.json" set "CARGOTWIN_PROJECT=C:\Users\Artur\Documents\Codex\2026-12-11\new-chat\CargoTwin\CargoTwin"
if not exist "%CARGOTWIN_PROJECT%\flows.json" (
  echo CargoTwin project folder was not found. Extract the complete project archive first.
  pause
  exit /b 1
)
cd /d "%CARGOTWIN_PROJECT%"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js and run this file again.
  pause
  exit /b 1
)
echo CargoTwin dashboard: http://127.0.0.1:1880/cargotwin
echo Keep this window open while using CargoTwin.
set "CARGOTWIN_RED="
for /f "delims=" %%R in ('node.exe resolve-node-red.js') do set "CARGOTWIN_RED=%%R"
if defined CARGOTWIN_RED (
  node.exe launch-node-red.js "%CARGOTWIN_RED%"
) else (
  call npx.cmd --yes --package node-red@5.0.10 node-red --userDir . --settings settings.js flows.json
)
echo.
echo CargoTwin stopped. Check the messages above before closing this window.
pause
