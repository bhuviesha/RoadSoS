@echo off
title RoadSOS Launcher
color 0A
echo.
echo  ==========================================
echo    RoadSOS - AI Emergency Platform
echo  ==========================================
echo.

:: ── Check config.env exists ──────────────────────────────────
if not exist "config.env" (
    echo [ERROR] config.env not found!
    echo Please make sure config.env is in this folder.
    pause & exit /b 1
)

:: ── Parse config.env and set variables ───────────────────────
echo [1/4] Reading configuration...
for /f "usebackq tokens=1,* delims==" %%A in ("config.env") do (
    set "line=%%A"
    if not "!line:~0,1!"=="#" if not "%%A"=="" (
        set "%%A=%%B"
    )
)

:: Use delayed expansion for the loop above
setlocal enabledelayedexpansion
for /f "usebackq tokens=1,* delims==" %%A in ("config.env") do (
    set "ln=%%A"
    set "first=!ln:~0,1!"
    if not "!first!"=="#" if not "%%A"=="" (
        set "%%A=%%B"
    )
)

:: ── Write backend/.env ───────────────────────────────────────
echo [2/4] Writing backend\.env...
(
echo # Auto-generated from config.env — do not edit directly
echo AZURE_AI_KEY=%AZURE_AI_KEY%
echo AZURE_AI_BASE_URL=%AZURE_AI_BASE_URL%
echo AZURE_AI_MODEL=%AZURE_AI_MODEL%
echo AZURE_MAPS_KEY=%AZURE_MAPS_KEY%
echo AZURE_COMM_ENDPOINT=%AZURE_COMM_ENDPOINT%
echo AZURE_COMM_KEY=%AZURE_COMM_KEY%
echo AZURE_COMM_SENDER=%AZURE_COMM_SENDER%
echo SECRET_KEY=%SECRET_KEY%
echo DATABASE_URL=%DATABASE_URL%
echo MCP_SERVER_URL=%MCP_SERVER_URL%
) > backend\.env

:: ── Write frontend/.env ──────────────────────────────────────
echo [3/4] Writing frontend\.env...
(
echo # Auto-generated from config.env — do not edit directly
echo VITE_API_BASE_URL=%VITE_API_BASE_URL%
echo VITE_AZURE_MAPS_KEY=%AZURE_MAPS_KEY%
echo VITE_EMAILJS_SERVICE_ID=%VITE_EMAILJS_SERVICE_ID%
echo VITE_EMAILJS_TEMPLATE_ID=%VITE_EMAILJS_TEMPLATE_ID%
echo VITE_EMAILJS_PUBLIC_KEY=%VITE_EMAILJS_PUBLIC_KEY%
) > frontend\.env

:: ── Write mcp-server/.env ────────────────────────────────────
(
echo # Auto-generated from config.env — do not edit directly
echo AZURE_MAPS_KEY=%AZURE_MAPS_KEY%
) > mcp-server\.env

echo [4/4] Launching all services...
echo.

:: ── Free port 8000 ───────────────────────────────────────────
echo Freeing port 8000...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":8000 " ^| findstr "LISTENING"') do (
    taskkill /PID %%a /T /F >nul 2>&1
)
ping -n 2 127.0.0.1 >nul

:: ── Start MCP server ─────────────────────────────────────────
echo Starting MCP Tool Server on :8001...
start "RoadSOS MCP Server" cmd /k "cd /d %~dp0mcp-server && python -m venv venv 2>nul & venv\Scripts\activate && pip install -r requirements.txt -q && uvicorn server:app --port 8001"

ping -n 3 127.0.0.1 >nul

:: ── Start Backend ─────────────────────────────────────────────
echo Starting Backend API on :8000...
start "RoadSOS Backend" cmd /k "cd /d %~dp0backend && venv\Scripts\activate && python -m uvicorn main:app --reload --port 8000"

ping -n 5 127.0.0.1 >nul

:: ── Start Frontend ────────────────────────────────────────────
echo Starting Frontend on :5173...
start "RoadSOS Frontend" cmd /k "cd /d %~dp0frontend && npm install -q && npm run dev"

echo.
echo  ==========================================
echo    All services started!
echo.
echo    Frontend  →  http://localhost:5173
echo    Backend   →  http://localhost:8000
echo    MCP       →  http://localhost:8001
echo    API Docs  →  http://localhost:8000/docs
echo  ==========================================
echo.
echo  Close this window at any time.
echo  All services run in their own windows.
pause
