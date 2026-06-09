@echo off
chcp 65001 >nul
title KuzPotato Server
color 0A
cls

echo =========================================
echo     KuzPotato Authentication Server
echo =========================================
echo.
echo Запускаем сервер на http://localhost:3000
echo.
echo Для остановки нажмите Ctrl+C
echo.
echo =========================================
echo.

cd /d "%~dp0"
REM Try to run with node, then py launcher, then python, otherwise show message
echo Запуск сервера в папке: %~dp0
if exist "%~dp0\server.js" (
    echo Пытаюсь запустить node server.js ...
    node server.js 2>nul && goto :launched
)
if exist "%SYSTEMROOT%\py.exe" (
    echo Пытаюсь запустить Python (py -3 server.py) ...
    py -3 server.py 2>nul && goto :launched
)
echo Пытаюсь запустить python ...
python server.py 2>nul && goto :launched

echo Ошибка: не удалось запустить сервер автоматически.
echo Проверьте, установлен ли Node.js или Python, и запустите вручную: start-server.bat
pause
exit /b 1

:launched
echo Сервер запущен. Откроется браузер через несколько секунд...

REM After starting server (if server spawns in foreground this may not execute until it stops).
start "" "http://localhost:3000/login.html"

pause
