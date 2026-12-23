@echo off
title Portfolio Dev Server - localhost:3140
cd /d "%~dp0"
echo Menyalakan Next.js dev server di http://localhost:3140 ...
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3140/"
call npm run dev -- -p 3140
pause
