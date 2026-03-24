@echo off
title Maison Fashion — Run
color 0B

echo.
echo  =====================================================
echo    MAISON FASHION — Starting All Services
echo  =====================================================
echo.
echo   BACKEND   → http://localhost:5000
echo   FRONTEND  → http://localhost:3000
echo   AI SERVICE→ http://localhost:8000
echo.
echo   Press Ctrl+C to stop everything
echo  =====================================================
echo.

call npm run dev

pause
