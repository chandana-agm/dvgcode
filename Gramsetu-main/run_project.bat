@echo off
title GramSetu AI Launcher
echo ===================================================
echo           STARTING GRAMSETU AI PLATFORM
echo ===================================================
echo.
echo [1/2] Launching Backend Server on port 8000...
start "GramSetu Backend (Port 8000)" cmd /k "cd /d "%~dp0backend" && python main.py"

echo [2/2] Launching Mobile Web Frontend on port 8081...
start "GramSetu Mobile App (Port 8081)" cmd /k "cd /d "%~dp0mobile" && npx expo start --web"

echo.
echo ===================================================
echo Both services are now starting in separate windows:
echo - Mobile App:      http://localhost:8081
echo - Web Dashboard:   http://localhost:8000/dashboard
echo - Presentation:    http://localhost:8000/presentation
echo - Backend API Docs:http://localhost:8000/docs
echo ===================================================
echo.
timeout /t 5 >nul
start http://localhost:8081
start http://localhost:8000/dashboard
pause
