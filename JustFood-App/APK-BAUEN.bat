@echo off
setlocal
cd /d "%~dp0"
title JustFood - APK bauen
set "KEYDIR=C:\AndroidTools\JustFood-Schluessel"
set "NEWKEY="
if exist "keystore.properties" goto build
if exist "%KEYDIR%\keystore.properties" goto build
if exist "projekt\keystore.properties" goto build
echo.
echo  Es wurde kein Schluessel fuer JustFood gefunden.
echo.
echo  Hast du JustFood schon auf dem Handy? Dann brich ab und
echo  kopiere zuerst deinen gesicherten Schluessel nach:
echo  %KEYDIR%
echo.
echo  Baust du JustFood zum ersten Mal? Dann waehle N.
echo.
choice /C AN /N /M " [A] Abbrechen   [N] Neuer Schluessel: "
if errorlevel 2 goto newkey
exit /b 1
:newkey
set "NEWKEY=newkey"
:build
call "projekt\build_apk.bat" nopause %NEWKEY%
if errorlevel 1 goto fail
if not exist "projekt\app\build\outputs\apk\release\app-release.apk" goto fail
move /y "projekt\app\build\outputs\apk\release\app-release.apk" "JustFood.apk" >nul
if errorlevel 1 goto fail
echo.
echo  Fertig! Deine App heisst JustFood.apk
if /i not "%~1"=="still" start "" explorer /select,"%~dp0JustFood.apk"
if /i not "%~1"=="still" pause
exit /b 0
:fail
echo.
echo  Das hat nicht geklappt. Bitte schicke die letzten Zeilen von oben.
if /i not "%~1"=="still" pause
exit /b 1
