@echo off
title manaal-maple : dev
cd /d "%~dp0"
node scripts\dev.mjs %*
echo.
echo [dev] stopped.
pause
