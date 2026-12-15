@echo off
rem Finds what the High setting costs in the woods on this computer: the wild land's run, once as High is and once
rem with each of its extras turned off, nothing saved. Put this file beside AscendantDao.exe and double-click it.
rem It takes about twenty minutes; leave the computer alone, plugged in, until it says it is done.
setlocal
cd /d "%~dp0"
if not exist AscendantDao.exe (echo AscendantDao.exe is not here. Put this file in the game's folder. & pause & exit /b 1)
set "OUT=%~dp0measured\woods"
call :run high ""
call :run no-contact-shade noao
call :run no-edge-smoothing msaa1
call :run two-shadow-layers casc2
call :run nearer-detail lod10
call :run fewer-pixels scale80
call :run lighter-detail lod15
echo.
echo Done. The results are in "%OUT%".
pause
exit /b 0

:run
echo %1...
mkdir "%OUT%\%1" 2>nul
if "%~2"=="" (start /wait "" AscendantDao.exe -bench wilds -census -out "%OUT%\%1" -logFile "%OUT%\%1\player.log" -screen-width 1600 -screen-height 900 -screen-fullscreen 0) else (start /wait "" AscendantDao.exe -bench wilds -census -try %2 -out "%OUT%\%1" -logFile "%OUT%\%1\player.log" -screen-width 1600 -screen-height 900 -screen-fullscreen 0)
exit /b 0
