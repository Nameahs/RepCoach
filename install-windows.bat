@echo off
rem RepCoach installer for Windows. Run this once (and again after pulling updates).
rem It installs everything, builds the app, and adds one RepCoach icon to your desktop and Start menu.
rem After that, just use the RepCoach icon. Closing the RepCoach window stops it.
setlocal
cd /d "%~dp0"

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
rem Close servers left over from the old two-window setup, if any.
taskkill /fi "WINDOWTITLE eq RepCoach API*" /t /f >nul 2>nul
taskkill /fi "WINDOWTITLE eq RepCoach app*" /t /f >nul 2>nul

echo [1/3] Setting up the backend...
if not exist "backend\.venv\Scripts\python.exe" %PY% -m venv backend\.venv
if not exist "backend\.venv\Scripts\pythonw.exe" goto :fail
"backend\.venv\Scripts\python.exe" -m pip install --quiet --disable-pip-version-check -r backend\requirements.txt
if errorlevel 1 goto :fail

echo [2/3] Building the app. This takes a minute the first time...
pushd frontend
call npm install --no-fund --no-audit --loglevel=error
if errorlevel 1 goto :fail_pop
call npm run build
if errorlevel 1 goto :fail_pop
popd

echo [3/3] Adding the RepCoach icon...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$w=New-Object -ComObject WScript.Shell;" ^
  "foreach($dir in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))){" ^
  " $s=$w.CreateShortcut((Join-Path $dir 'RepCoach.lnk'));" ^
  " $s.TargetPath='%~dp0backend\.venv\Scripts\pythonw.exe'; $s.Arguments='desktop.py';" ^
  " $s.WorkingDirectory='%~dp0backend'; $s.IconLocation='%~dp0assets\repcoach.ico';" ^
  " $s.Description='RepCoach running coach'; $s.Save() };" ^
  "Remove-Item -ErrorAction SilentlyContinue (Join-Path ([Environment]::GetFolderPath('Desktop')) 'Stop RepCoach.lnk')"
del /q start-windows.bat stop-windows.bat >nul 2>nul

echo.
echo Done. Opening RepCoach. From now on, just use the RepCoach icon.
start "" "backend\.venv\Scripts\pythonw.exe" "backend\desktop.py"
timeout /t 4 /nobreak >nul
exit /b 0

:need_node
echo Node.js is not installed. Install the LTS version from nodejs.org, then run this again.
start "" https://nodejs.org/en/download
pause
exit /b 1

:need_python
echo Python is not installed. Install it from python.org and tick "Add python.exe to PATH", then run this again.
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
