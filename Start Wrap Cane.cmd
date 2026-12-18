@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is needed. Install the LTS version from https://nodejs.org/ and open this file again.
  pause
  exit /b 1
)
start "Wrap Cane server" node server.js
start "" http://localhost:3000/shop
