@echo off
echo Starting backend...
start "Backend" cmd /k "cd backend && python app.py"

echo Starting frontend...
start "Frontend" cmd /k "cd frontend && pnpm dev"

echo Both backend and frontend have been started in separate windows!

