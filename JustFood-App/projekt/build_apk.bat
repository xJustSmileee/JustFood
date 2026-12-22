@echo off
setlocal
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\tools.ps1" -NewKey "%~2"
if errorlevel 1 goto fail
call "scripts\env.bat"
call "%GRADLE_BIN%" --no-daemon assembleRelease "-PnyxAgp=%NYX_AGP%" "-PnyxKotlin=%NYX_KOTLIN%"
set "RC=%ERRORLEVEL%"
call "%GRADLE_BIN%" --stop >nul 2>&1
if not "%RC%"=="0" goto fail
if /i not "%~1"=="nopause" pause
exit /b 0
:fail
if /i not "%~1"=="nopause" pause
exit /b 1
