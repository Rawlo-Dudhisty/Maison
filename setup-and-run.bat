@echo off
title Maison Fashion House — Setup ^& Run
color 0A

echo.
echo  =====================================================
echo    MAISON FASHION HOUSE — Windows Setup and Run
echo  =====================================================
echo.

:: ── Step 1: Check Node.js ────────────────────────────────
node -v >nul 2>&1
IF ERRORLEVEL 1 (
    echo  [ERROR] Node.js is NOT installed.
    echo  Download it from: https://nodejs.org
    echo  Install the LTS version, then re-run this file.
    pause & exit /b
)
for /f "tokens=*" %%i in ('node -v') do set NODE_VER=%%i
echo  [OK] Node.js %NODE_VER% found

:: ── Step 2: Check Python ─────────────────────────────────
python --version >nul 2>&1
IF ERRORLEVEL 1 (
    echo  [ERROR] Python is NOT installed.
    echo  Download it from: https://python.org
    echo  Make sure to check "Add Python to PATH" during install.
    pause & exit /b
)
for /f "tokens=*" %%i in ('python --version') do set PY_VER=%%i
echo  [OK] %PY_VER% found

:: ── Step 3: Check PostgreSQL ─────────────────────────────
psql --version >nul 2>&1
IF ERRORLEVEL 1 (
    echo  [WARN] psql not found in PATH.
    echo  Make sure PostgreSQL is installed and running.
    echo  Download: https://www.postgresql.org/download/windows/
) ELSE (
    for /f "tokens=*" %%i in ('psql --version') do set PG_VER=%%i
    echo  [OK] %PG_VER% found
)

echo.
echo  ── Installing all dependencies ──
echo.

:: ── Install concurrently in root ─────────────────────────
echo  [1/4] Installing root packages (concurrently)...
call npm install
IF ERRORLEVEL 1 ( echo  [ERROR] Root npm install failed. & pause & exit /b )

:: ── Install backend ──────────────────────────────────────
echo  [2/4] Installing backend packages...
cd backend
call npm install
IF ERRORLEVEL 1 ( echo  [ERROR] Backend npm install failed. & pause & exit /b )
cd ..

:: ── Install frontend ─────────────────────────────────────
echo  [3/4] Installing frontend packages...
cd frontend
call npm install
IF ERRORLEVEL 1 ( echo  [ERROR] Frontend npm install failed. & pause & exit /b )
cd ..

:: ── Install Python AI service ────────────────────────────
echo  [4/4] Installing AI service packages...
pip install -r ai-service\requirements.txt
IF ERRORLEVEL 1 ( echo  [WARN] Some AI packages failed. AI features may not work. )

echo.
echo  ── Database Setup ──
echo.
echo  If you haven't set up the database yet, open pgAdmin
echo  and run the following SQL:
echo.
echo     CREATE DATABASE maison_db;
echo.
echo  Then open and run:
echo     database\migrations\001_init.sql
echo.
set /p DB_DONE="Have you set up the database? (y/n): "
IF /I NOT "%DB_DONE%"=="y" (
    echo  Please set up the database first, then re-run this file.
    pause & exit /b
)

echo.
echo  =====================================================
echo   Starting ALL services in ONE terminal...
echo  =====================================================
echo.
echo   BACKEND   → http://localhost:5000
echo   FRONTEND  → http://localhost:3000
echo   AI SERVICE→ http://localhost:8000
echo.
echo   Press Ctrl+C to stop everything
echo  =====================================================
echo.

:: ── Start all with concurrently ──────────────────────────
call npm run dev

pause
