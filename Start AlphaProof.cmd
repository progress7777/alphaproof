@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
node --version >nul 2>nul
if errorlevel 1 goto missing
node launcher.cjs
set "AP_EXIT=%ERRORLEVEL%"
if not "%AP_NONINTERACTIVE%"=="1" pause
exit /b %AP_EXIT%
:missing
echo Node.js 22+ is required. Install from https://nodejs.org/ and try again.
if not "%AP_NONINTERACTIVE%"=="1" pause
exit /b 1
