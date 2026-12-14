@echo off
setlocal
title PIXEL VAULT // STEAM DEAL HUNTER
cd /d "%~dp0"

echo ============================================================
echo   PIXEL VAULT // STEAM ^& KEY STORE DEAL HUNTER
echo ============================================================
echo.

:: --- If something is already on port 8765, stop it first ---
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue; if ($c) { Write-Host '[WARN] Port 8765 is busy - stopping the old instance...'; $c | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }; Start-Sleep -Milliseconds 800 }"

:: --- Start the server (minimized window with logs) ---
start "PIXEL VAULT SERVER" /min python "%~dp0run.py"

echo [*] Starting local server on port 8765 ...

:: --- Wait until it actually responds (max ~30s) ---
set /a tries=0
:waitloop
set /a tries+=1
set "TRY=%tries%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $null = Invoke-WebRequest -Uri 'http://localhost:8765/index.html' -UseBasicParsing -TimeoutSec 2; exit 0 } catch { Write-Host ('[check #' + $env:TRY + '] not up yet: ' + $_.Exception.Message); exit 1 }"
if not errorlevel 1 goto ready
if %tries% geq 60 goto failed
powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Sleep -Milliseconds 500"
goto waitloop

:failed
echo.
echo [ERROR] Server failed to start within 30 seconds.
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { '       listening: ' + $_.LocalAddress + ':' + $_.LocalPort + ' pid=' + $_.OwningProcess }"
echo.
pause
exit /b 1

:ready
echo.
echo [OK] Server is LIVE  -  http://localhost:8765/index.html
echo.
echo ============================================================
echo   Press ENTER in this window to SHUT DOWN the server.
echo ============================================================
echo.
pause > nul

:: --- Shutdown: kill whatever is listening on 8765 ---
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }; Start-Sleep -Milliseconds 500; if (Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue) { exit 1 } else { exit 0 }"
if errorlevel 1 (
    echo [WARN] Port 8765 still busy - you may need to close the server window manually.
) else (
    echo [OK] Server shut down. Safe travels, adventurer!
)
echo.
timeout /t 3 > nul
exit /b 0
