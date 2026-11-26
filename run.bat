@echo off
setlocal
cd /d "%~dp0"

echo ===================================================
echo   TAROT TALK - KHOI CHAY HE THONG (WEB + MOBILE)
echo ===================================================

:: 1. Kiem tra neu frontend chua cai node_modules
if not exist "%~dp0frontend\node_modules\" (
    echo [THONG BAO] Dang cai dat npm packages cho Frontend...
    pushd "%~dp0frontend"
    call npm install
    popd
    echo [THANH CONG] Da cai dat xong Frontend dependencies!
)

:: 2. Kiem tra neu mobile chua cai node_modules
if exist "%~dp0mobile\package.json" (
    if not exist "%~dp0mobile\node_modules\" (
        echo [THONG BAO] Dang cai dat npm packages cho Mobile Expo...
        pushd "%~dp0mobile"
        call npm install
        popd
        echo [THANH CONG] Da cai dat xong Mobile dependencies!
    )
)

:: 3. Tu dong nhan dien IP Tailscale (100.x.y.z) neu dang bat VPN
set "TAILSCALE_IP="
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4" ^| findstr /r /c:": 100\.[0-9]"') do (
    for /f "tokens=* delims= " %%b in ("%%a") do set "TAILSCALE_IP=%%b"
)

echo [1/3] Dang khoi chay Backend FastAPI (:2643)...
start "Tarot Talk - Backend API" /MIN /D "%~dp0" cmd /k "python run_api.py"

echo [2/3] Dang khoi chay Frontend React SPA (:5173)...
start "Tarot Talk - Frontend Web" /MIN /D "%~dp0frontend" cmd /k "npm run dev"

:: Cho 2 giay de server khoi tao roi tu dong mo trinh duyet
ping -n 3 127.0.0.1 >nul
start http://localhost:5173

echo.
echo ===================================================
echo [HOAN TAT WEB] Backend ^& Frontend dang chay nen:
echo - Frontend Web:    http://localhost:5173
echo - Backend API:     http://localhost:2643/api/v1/docs
if defined TAILSCALE_IP (
    echo - Mobile Expo URL: exp://%TAILSCALE_IP%:8081 (Tailscale Ready^)
) else (
    echo - Mobile Expo URL: LAN / Emulator Mode
)
echo ===================================================
echo.

if exist "%~dp0mobile\package.json" (
    if defined TAILSCALE_IP (
        echo [3/3] Dang khoi chay Mobile Expo QR qua Tailscale (%TAILSCALE_IP%^)...
        set "REACT_NATIVE_PACKAGER_HOSTNAME=%TAILSCALE_IP%"
    ) else (
        echo [3/3] Dang khoi chay Mobile Expo QR (Che do LAN/Emulator^)...
    )
    cd /d "%~dp0mobile"
    call npx expo start -c
)

endlocal
