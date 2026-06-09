@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Starting KuzPotato server and opening login page...
REM Use short 8.3 path to avoid issues with non-ascii characters in path
for %%I in ("%~dp0.") do set SHORTPATH=%%~sI
echo Starting KuzPotato server from %SHORTPATH%
start "KuzPotato Server" cmd /k ""%SHORTPATH%start-server.bat""
timeout /t 1 /nobreak >nul
start "" "http://localhost:3000/login.html"
exit /b 0
