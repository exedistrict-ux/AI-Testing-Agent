@echo off
echo Starting AntiGravity Platform...

:: Start Backend
start cmd /k "cd server && venv\Scripts\activate && python main.py"

:: Start Frontend
start cmd /k "cd client && npm run dev"

echo Platform is launching. Check the new terminal windows for logs.
echo Frontend: http://localhost:3000
echo Backend: http://localhost:8000
