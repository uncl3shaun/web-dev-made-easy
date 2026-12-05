@echo off
rem windows: double-click start.bat
rem if node is missing it downloads portable node into kinox\.node, then npm install and start
cd /d "%~dp0kinox"

if exist ".node\node.exe" set "PATH=%CD%\.node;%PATH%"

where node >nul 2>nul
if errorlevel 1 goto getnode
node -e "process.exit(process.versions.node.split('.')[0] >= 18 ? 0 : 1)"
if errorlevel 1 goto getnode
goto run

:getnode
echo node not found, downloading portable node 22 (only once)...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol='Tls12';" ^
  "$arch = 'x64'; if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { $arch = 'arm64' };" ^
  "$url = 'https://nodejs.org/dist/latest-v22.x/';" ^
  "$sums = (Invoke-WebRequest -UseBasicParsing ($url + 'SHASUMS256.txt')).Content;" ^
  "$file = [regex]::Match($sums, 'node-v[0-9.]+-win-' + $arch + '[.]zip').Value;" ^
  "Invoke-WebRequest -UseBasicParsing ($url + $file) -OutFile node.zip;" ^
  "if (Test-Path .node) { Remove-Item -Recurse -Force .node };" ^
  "Expand-Archive node.zip -DestinationPath node-tmp;" ^
  "Move-Item (Get-ChildItem node-tmp)[0].FullName .node;" ^
  "Remove-Item -Recurse -Force node-tmp, node.zip"
if not exist ".node\node.exe" (
  echo could not download node. check internet, or install it from nodejs.org
  pause
  exit /b 1
)
set "PATH=%CD%\.node;%PATH%"

:run
for /f %%v in ('node -v') do echo node %%v
if not exist node_modules call npm install
if errorlevel 1 (
  pause
  exit /b 1
)
call npm run dev
pause
