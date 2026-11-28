@echo off
rem Double-click to run RepCoach on Windows (or use the RepCoach shortcut on your desktop).
rem First run: installs what it needs and adds the desktop shortcut.
rem Already running: just opens the app.
setlocal
cd /d "%~dp0"

rem If the app is already running, just open it.
netstat -ano | findstr /c:":5173 " | findstr /c:"LISTENING" >nul
if not errorlevel 1 (
  start "" http://localhost:5173
  exit /b 0
)

where node >nul 2>nul
if errorlevel 1 goto :need_node

set "PY="
where py >nul 2>nul
if not errorlevel 1 set "PY=py"
if defined PY goto :have_python
where python >nul 2>nul
if not errorlevel 1 set "PY=python"
if not defined PY goto :need_python

:have_python
echo Starting RepCoach...
if not exist "backend\.venv\Scripts\python.exe" (
  echo First run: setting up. This takes a minute or two.
  %PY% -m venv backend\.venv
)
if not exist "backend\.venv\Scripts\python.exe" goto :fail
"backend\.venv\Scripts\python.exe" -m pip install --quiet --disable-pip-version-check -r backend\requirements.txt
if errorlevel 1 goto :fail

pushd frontend
call npm install --no-fund --no-audit --loglevel=error
if errorlevel 1 goto :fail_pop
popd

call :make_shortcut

rem Servers run in two minimized windows. Use "Stop RepCoach" (or close them) to stop.
start "RepCoach API" /min cmd /k "cd /d "%~dp0backend" && .venv\Scripts\python.exe app.py"
start "RepCoach app" /min cmd /k "cd /d "%~dp0frontend" && npm run dev"

rem Wait until the app answers (up to about 30 seconds), then open it.
set /a tries=0
:wait
timeout /t 1 /nobreak >nul
set /a tries+=1
netstat -ano | findstr /c:":5173 " | findstr /c:"LISTENING" >nul
if errorlevel 1 if %tries% lss 30 goto :wait
start "" http://localhost:5173
exit /b 0

:make_shortcut
rem Adds "RepCoach" and "Stop RepCoach" shortcuts to the desktop (OneDrive desktops included). Runs once.
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$d=[Environment]::GetFolderPath('Desktop'); $w=New-Object -ComObject WScript.Shell;" ^
  "if(-not (Test-Path (Join-Path $d 'RepCoach.lnk'))){" ^
  " $s=$w.CreateShortcut((Join-Path $d 'RepCoach.lnk')); $s.TargetPath='%~dp0start-windows.bat'; $s.WorkingDirectory='%~dp0'; $s.IconLocation='%~dp0assets\repcoach.ico'; $s.WindowStyle=7; $s.Description='Start RepCoach'; $s.Save();" ^
  " $t=$w.CreateShortcut((Join-Path $d 'Stop RepCoach.lnk')); $t.TargetPath='%~dp0stop-windows.bat'; $t.WorkingDirectory='%~dp0'; $t.IconLocation='%SystemRoot%\System32\shell32.dll,131'; $t.WindowStyle=7; $t.Save();" ^
  " Write-Host 'Added RepCoach shortcuts to your desktop.' }"
exit /b 0

:need_node
echo Node.js is not installed. Install the LTS version from nodejs.org, then run RepCoach again.
start "" https://nodejs.org/en/download
pause
exit /b 1

:need_python
echo Python is not installed. Install it from python.org and tick "Add python.exe to PATH", then run RepCoach again.
start "" https://www.python.org/downloads/
pause
exit /b 1

:fail_pop
popd
:fail
echo.
echo Something failed above. Copy the red text and send it to Claude.
pause
exit /b 1
