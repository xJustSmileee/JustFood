import pathlib
A=pathlib.Path('JustFood-App'); P=A/'projekt'
def bat(p,t): t.encode('ascii'); p.write_bytes(t.strip().replace('\n','\r\n').encode('ascii')+b'\r\n')
bat(A/'APK-BAUEN.bat',r'''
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
''')
bat(P/'build_apk.bat',r'''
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
''')
ps=r'''
param([string]$NewKey = '')
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$proj = Split-Path $PSScriptRoot -Parent
$haupt = Split-Path $proj -Parent
$root = 'C:\AndroidTools'
$keyDir = Join-Path $root 'JustFood-Schluessel'
New-Item -ItemType Directory -Force $root | Out-Null

function Get-Zip($url, $ziel) {
  Write-Host "Lade $url"
  $z = Join-Path $env:TEMP ('jf-' + [guid]::NewGuid() + '.zip'); $t = Join-Path $root ('neu-' + [guid]::NewGuid())
  Invoke-WebRequest $url -OutFile $z -UseBasicParsing
  Expand-Archive $z $t; $k = @(Get-ChildItem $t)
  New-Item -ItemType Directory -Force (Split-Path $ziel) | Out-Null
  if ($k.Count -eq 1 -and $k[0].PSIsContainer) { Move-Item $k[0].FullName $ziel } else { Move-Item $t $ziel }
  Remove-Item $z -Force; if (Test-Path $t) { Remove-Item $t -Recurse -Force }
}
function Test-Jdk($p) {
  if (-not $p -or -not (Test-Path "$p\bin\javac.exe") -or -not (Test-Path "$p\release")) { return $false }
  $m = [regex]::Match((Get-Content "$p\release" -Raw), 'JAVA_VERSION="(\d+)')
  return $m.Success -and [int]$m.Groups[1].Value -ge 17 -and [int]$m.Groups[1].Value -le 22
}
try {
  # Java
  $jdk = @("$root\jdk17", "$proj\tools\jdk17", $env:JAVA_HOME, "$env:ProgramFiles\Android\Android Studio\jbr") | Where-Object { Test-Jdk $_ } | Select-Object -First 1
  if (-not $jdk) { Get-Zip 'https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse' "$root\jdk17"; $jdk = "$root\jdk17" }
  $env:JAVA_HOME = $jdk

  # Android SDK
  $sdk = @("$root\sdk", "$proj\tools\sdk", $env:ANDROID_HOME, "$env:LOCALAPPDATA\Android\Sdk") | Where-Object { $_ -and (Test-Path "$_\platforms\android-35\android.jar") -and (Test-Path "$_\build-tools\35.0.0\aapt2.exe") } | Select-Object -First 1
  if (-not $sdk) {
    $sdk = "$root\sdk"; $sm = "$sdk\cmdline-tools\latest\bin\sdkmanager.bat"
    if (-not (Test-Path $sm)) { Get-Zip 'https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip' "$sdk\cmdline-tools\latest" }
    Write-Host 'Die Android-Werkzeuge haben Lizenzbedingungen. Bitte lies sie und bestaetige mit y.'
    & $sm "--sdk_root=$sdk" "platforms;android-35" "build-tools;35.0.0"
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path "$sdk\platforms\android-35\android.jar")) { throw 'Android-Werkzeuge konnten nicht geladen werden.' }
  }

  # Gradle
  $gradle = @("$root\gradle-8.9\bin\gradle.bat") + @(Get-ChildItem "$env:USERPROFILE\.gradle\wrapper\dists\gradle-8.9-*\*\gradle-8.9\bin\gradle.bat" -ErrorAction SilentlyContinue | ForEach-Object FullName) | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $gradle) { Get-Zip 'https://services.gradle.org/distributions/gradle-8.9-bin.zip' "$root\gradle-8.9"; $gradle = "$root\gradle-8.9\bin\gradle.bat" }

  # Schluessel: Hauptordner, dann AndroidTools, dann Projekt
  $props = @("$haupt\keystore.properties", "$keyDir\keystore.properties", "$proj\keystore.properties") | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $props) {
    if ($NewKey -ne 'newkey') { throw 'Kein Schluessel gefunden. Bitte APK-BAUEN.bat benutzen.' }
    New-Item -ItemType Directory -Force $keyDir | Out-Null
    if (Test-Path "$keyDir\justfood.jks") { throw "In $keyDir liegt schon ein Schluessel ohne keystore.properties. Bitte zuerst pruefen." }
    $bytes = New-Object byte[] 24; $rng = [Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes)
    $pw = -join ($bytes | ForEach-Object { $_.ToString('x2') })
    $env:JF_PW = $pw
    $ErrorActionPreference = 'Continue'
    & "$jdk\bin\keytool.exe" -genkeypair -keystore "$keyDir\justfood.jks" -storetype PKCS12 -alias justfood -keyalg RSA -keysize 4096 -validity 36500 -dname 'CN=JustFood' -storepass:env JF_PW -keypass:env JF_PW 2>$null
    $rc = $LASTEXITCODE; $ErrorActionPreference = 'Stop'; $env:JF_PW = $null
    if ($rc -ne 0) { throw 'Schluessel konnte nicht erstellt werden.' }
    [IO.File]::WriteAllText("$keyDir\keystore.properties", "storeFile=justfood.jks`nstorePassword=$pw`nkeyAlias=justfood`nkeyPassword=$pw`n")
    $props = "$keyDir\keystore.properties"
    Write-Host "Neuer Schluessel gespeichert in $keyDir. Bitte auf einen USB-Stick kopieren."
  }
  $qd = Split-Path $props -Parent
  if ($qd -ne $proj) { Copy-Item $props "$proj\keystore.properties" -Force; Copy-Item "$qd\justfood.jks" "$proj\justfood.jks" -Force }

  [IO.File]::WriteAllText("$proj\local.properties", 'sdk.dir=' + $sdk.Replace('\', '/') + "`n")
  $agp = '8.7.3'; $kt = '2.0.21'
  $out = "@echo off`r`nset `"JAVA_HOME=$jdk`"`r`nset `"ANDROID_HOME=$sdk`"`r`nset `"GRADLE_BIN=$gradle`"`r`nset `"NYX_AGP=$agp`"`r`nset `"NYX_KOTLIN=$kt`"`r`n"
  [IO.File]::WriteAllText("$PSScriptRoot\env.bat", $out, [Text.Encoding]::Default)
  exit 0
} catch { Write-Host ''; Write-Host ('FEHLER: ' + $_.Exception.Message); exit 1 }
'''
(P/'scripts/tools.ps1').write_bytes(b'\xef\xbb\xbf'+ps.strip().replace('\n','\r\n').encode()+b'\r\n')
(A/'LIES-MICH.txt').write_bytes(b'\xef\xbb\xbf'+'''JUSTFOOD AUF DEIN HANDY BRINGEN

1. Entpacke diese ZIP. Doppelklicke auf APK-BAUEN.bat und warte, bis "Fertig!" erscheint.
2. Verbinde dein Handy per USB. Kopiere JustFood.apk in den Ordner "Download" auf dem Handy.
3. Öffne auf dem Handy "Eigene Dateien", dann "Download", und tippe JustFood.apk an.
   Erlaube die Installation, wenn das Handy fragt. Tippe auf Installieren oder Aktualisieren.
4. Fertig. Den entpackten Ordner auf dem PC kannst du löschen.

WICHTIG
- Kopiere den Ordner C:\\AndroidTools\\JustFood-Schluessel auf einen USB-Stick.
  Ohne diesen Schlüssel kannst du JustFood später nicht aktualisieren, ohne deine Daten zu verlieren.
- Lösche C:\\AndroidTools nicht.
- Damit Erinnerungen pünktlich kommen: Einstellungen > Akku > Hintergrundnutzung >
  "Nie in Standby versetzte Apps" > JustFood hinzufügen.
- Sichere deine Einträge ab und zu in JustFood: Profil > Daten sichern.
'''.replace('\n','\r\n').encode())
