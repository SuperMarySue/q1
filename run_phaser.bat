@echo off
chcp 65001 >nul
echo ==========================================
echo     Space Explorer - Phaser Version
echo ==========================================
echo.

cd /d "%~dp0\phaser_version"

where python >nul 2>nul
if %errorlevel% == 0 (
    echo Starting local server with Python...
    start http://localhost:8000/
    python -m http.server 8000
) else (
    where node >nul 2>nul
    if %errorlevel% == 0 (
        echo Starting local server with Node.js...
        start http://localhost:8000/
        npx http-server -p 8000
    ) else (
        echo Please open index.html manually in your browser
        echo Or install Python/Node.js to run a local server
        pause
    )
)
