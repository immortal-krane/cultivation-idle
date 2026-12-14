@echo off
rem Measures the built world on this computer: both graphics settings, by day. Put this file beside AscendantDao.exe
rem and double-click it. It takes about half an hour; leave the computer alone until it says it is done.
setlocal
cd /d "%~dp0"
if not exist AscendantDao.exe (echo AscendantDao.exe is not here. Put this file in the game's folder. & pause & exit /b 1)
set "OUT=%~dp0measured"
mkdir "%OUT%\high" "%OUT%\lighter" 2>nul
echo 1 of 2: the High setting...
start /wait "" AscendantDao.exe -bench foothills -out "%OUT%\high" -logFile "%OUT%\high\player.log" -screen-width 1600 -screen-height 900 -screen-fullscreen 0
echo 2 of 2: the Lighter setting...
start /wait "" AscendantDao.exe -bench foothills -lighter -out "%OUT%\lighter" -logFile "%OUT%\lighter\player.log" -screen-width 1600 -screen-height 900 -screen-fullscreen 0
echo.
echo Done. The results are in "%OUT%".
pause
