@echo off
rem Double-click to run RepCoach locally on Windows.
rem Installs what it needs the first time, starts the API and the app, then opens Chrome.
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
echo [1/3] Setting up the Python backend...
if not exist "backend\.venv\Scripts\python.exe" %PY% -m venv backend\.venv
if errorlevel 1 goto :fail
"backend\.venv\Scripts\python.exe" -m pip install --quiet --disable-pip-version-check -r backend\requirements.txt
if errorlevel 1 goto :fail

echo [2/3] Installing the frontend. The first run takes a minute...
pushd frontend
call npm install --no-fund --no-audit
if errorlevel 1 goto :fail_pop
popd

echo [3/3] Starting RepCoach...
start "RepCoach API - keep open" cmd /k "cd /d "%~dp0backend" && .venv\Scripts\python.exe app.py"
start "RepCoach app - keep open" cmd /k "cd /d "%~dp0frontend" && npm run dev"
timeout /t 6 /nobreak >nul
start "" http://localhost:5173
echo.
echo RepCoach is running at http://localhost:5173
echo Two new windows are running the servers. Close them to stop RepCoach.
pause
exit /b 0

:need_node
echo Node.js is not installed. Install the LTS version from nodejs.org, then double-click this file again.
start "" https://nodejs.org/en/download
pause
exit /b 1

:need_python
echo Python is not installed. Install it from python.org and tick "Add python.exe to PATH", then double-click this file again.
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
