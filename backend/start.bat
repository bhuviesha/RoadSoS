@echo off
title RoadSOS Backend

echo [RoadSOS] Stopping any existing server on port 8000...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":8000 " ^| findstr "LISTENING"') do (
    echo   Killing process tree for PID %%a
    taskkill /PID %%a /T /F >nul 2>&1
)

echo [RoadSOS] Stopping all Python/uvicorn processes...
taskkill /IM python.exe /T /F >nul 2>&1
taskkill /IM uvicorn.exe /T /F >nul 2>&1
ping -n 3 127.0.0.1 >nul

echo [RoadSOS] Starting backend server...
call venv\Scripts\activate.bat
python -m uvicorn main:app --reload --port 8000
pause
