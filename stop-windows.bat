@echo off
rem Stops RepCoach: closes the two server windows and everything they started.
taskkill /fi "WINDOWTITLE eq RepCoach API*" /t /f >nul 2>nul
taskkill /fi "WINDOWTITLE eq RepCoach app*" /t /f >nul 2>nul
echo RepCoach stopped.
timeout /t 2 /nobreak >nul
