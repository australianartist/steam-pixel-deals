@echo off
setlocal
title PIXEL VAULT // STEAM DEAL HUNTER
cd /d "%~dp0"

echo ============================================================
echo   PIXEL VAULT // STEAM ^& KEY STORE DEAL HUNTER
echo ============================================================
echo.

:: --- Make sure Python is available ---
where python >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Python was not found on PATH. Install Python 3 and try again.
    pause
    exit /b 1
)

:: --- If something is already on port 8765, stop it first ---
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue; if ($c) { Write-Host '[WARN] Port 8765 is busy - stopping the old instance...'; $c | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }; Start-Sleep -Milliseconds 800 }"

:: --- Start the server (minimized window with logs) ---
start "PIXEL VAULT SERVER" /min python "%~dp0run.py"

echo [*] Starting local server on port 8765 ...

:: --- Wait until the port accepts TCP connections (fast socket probe) ---
set /a tries=0
:waitloop
set /a tries+=1
powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = New-Object Net.Sockets.TcpClient; try { $ar = $c.BeginConnect('127.0.0.1',8765,$null,$null); if (-not $ar.AsyncWaitHandle.WaitOne(400)) { exit 1 }; $c.EndConnect($ar); exit 0 } catch { exit 1 } finally { $c.Close() }"
if not errorlevel 1 goto ready
if %tries% geq 60 goto failed
goto waitloop

:failed
echo.
echo [ERROR] Server did not start within 30 seconds.
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { '         port 8765 held by pid ' + $_.OwningProcess }"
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

echo.
echo [*] Shutting down server...
powershell -NoProfile -ExecutionPolicy Bypass -Command "for ($i = 0; $i -lt 10; $i++) { $c = Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue; if (-not $c) { break }; $c | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }; Start-Sleep -Milliseconds 300 }; if (Get-NetTCPConnection -LocalPort 8765 -State Listen -ErrorAction SilentlyContinue) { exit 1 } else { exit 0 }"
if errorlevel 1 (
    echo [WARN] Port 8765 is still busy - close the "PIXEL VAULT SERVER" window manually.
    pause
    exit /b 1
)
echo [OK] Server shut down. Safe travels, adventurer!
echo.
ping -n 3 127.0.0.1 > nul
exit /b 0
