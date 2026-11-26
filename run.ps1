# PowerShell script de khoi chay Tarot Talk
Set-Location $PSScriptRoot

Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  TAROT TALK - KHOI CHAY HE THONG (POWERSHELL)" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan

# Kiem tra neu frontend chua co node_modules
if (-not (Test-Path "$PSScriptRoot\frontend\node_modules")) {
    Write-Host "[THONG BAO] Dang cai dat npm packages cho Frontend..." -ForegroundColor Yellow
    cmd.exe /c "cd /d `"$PSScriptRoot\frontend`" && npm install"
    Write-Host "[THANH CONG] Da cai dat xong npm dependencies!" -ForegroundColor Green
}

Write-Host "[1/2] Dang khoi chay Backend FastAPI (:2643)..." -ForegroundColor Green
Start-Process cmd.exe -ArgumentList "/k", "python run_api.py" -WorkingDirectory "$PSScriptRoot"

Write-Host "[2/2] Dang khoi chay Frontend React SPA (:5173)..." -ForegroundColor Green
Start-Process cmd.exe -ArgumentList "/k", "npm run dev" -WorkingDirectory "$PSScriptRoot\frontend"

Write-Host ""
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "[HOAN TAT] He thong dang duoc khoi chay:" -ForegroundColor Green
Write-Host "- Frontend Web:    http://localhost:5173" -ForegroundColor Yellow
Write-Host "- Backend API:     http://localhost:2643/api/v1/docs" -ForegroundColor Yellow
Write-Host "===================================================" -ForegroundColor Cyan

# Cho 2 giay de server khoi tao roi tu dong mo trinh duyet
Start-Sleep -Seconds 2
Start-Process "http://localhost:5173"
