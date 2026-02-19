@echo off
title America's Ass - Start Project

echo ============================================
echo   Lancement du projet America's Ass ($ASS)
echo ============================================
echo.

REM --- Définir les chemins ---
set BACKEND_DIR="%~dp0backend"
set FRONTEND_DIR="%~dp0frontend"
set VENV_DIR="%~dp0venv"

echo Backend: %BACKEND_DIR%
echo Frontend: %FRONTEND_DIR%
echo Venv: %VENV_DIR%
echo.

REM --- Vérifier que le venv existe ---
if not exist %VENV_DIR% (
    echo [ERREUR] Le dossier venv n'existe pas.
    echo Crée-le avec: python -m venv venv
    pause
    exit /b
)

REM --- Lancer le backend dans une nouvelle fenêtre ---
echo [1/2] Lancement du backend FastAPI...
start "BACKEND - FastAPI" cmd /k "cd %BACKEND_DIR% && ..\venv\Scripts\activate && uvicorn main:app --reload"

REM --- Petite pause pour laisser le backend démarrer ---
timeout /t 2 >nul

REM --- Lancer le frontend dans une nouvelle fenêtre ---
echo [2/2] Lancement du frontend (serveur local)...
start "FRONTEND - HTTP Server" cmd /k "cd %FRONTEND_DIR% && python -m http.server 5500"

REM --- Ouvrir automatiquement le site ---
echo Ouverture du site dans le navigateur...
start "" http://127.0.0.1:5500/index.html

echo.
echo ============================================
echo   Projet lancé ! Backend + Frontend actifs
echo ============================================
echo.
pause