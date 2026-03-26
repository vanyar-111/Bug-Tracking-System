@echo off
echo ==========================================
echo Bug Tracker System - Setup Script
echo ==========================================

echo.
echo [1/3] Setting up Backend...
cd backend
echo Installing Python dependencies...
pip install -r requirements.txt
echo Initializing database...
python database.py
cd ..

echo.
echo [2/3] Setting up Frontend...
cd frontend
echo Installing Node.js dependencies (requires pnpm)...
call pnpm install
cd ..

echo.
echo ==========================================
echo Setup Complete! 
echo You can now double-click 'start.bat' to run the project.
echo ==========================================
pause
