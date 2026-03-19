@echo off
chcp 65001 >nul
echo ==========================================
echo     Space Explorer - Pygame Version
echo ==========================================
echo.

cd /d "%~dp0\pygame_version"

python -c "import pygame" 2>nul
if errorlevel 1 (
    echo Installing pygame...
    pip install pygame
)

echo Starting game...
python game.py

if errorlevel 1 (
    echo.
    echo Error: Failed to start game
    pause
)
