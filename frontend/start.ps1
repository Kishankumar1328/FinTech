# SME Financial Health Assessment Platform - Frontend Startup Script

Write-Host "🚀 Starting SME Financial Health Assessment Frontend..." -ForegroundColor Cyan
Write-Host ""

Set-Location d:\HCLTech\FinTech\frontend

# Check if node_modules exists
if (-Not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "✅ Frontend is starting..." -ForegroundColor Green
Write-Host "📍 URL: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""

# Start the dev server
npm run dev
