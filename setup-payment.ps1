# Payment Integration Setup Script
# Run this to set up the payment system

Write-Host "🚀 Payment Integration Setup Script" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "backend\app\main.py")) {
    Write-Host "❌ Error: Please run this script from the FinTech project root directory" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Project directory verified" -ForegroundColor Green
Write-Host ""

# Step 1: Install Python dependencies
Write-Host "📦 Installing Python dependencies..." -ForegroundColor Yellow
Set-Location backend
pip install razorpay python-dotenv cryptography alembic
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependencies installed" -ForegroundColor Green
Write-Host ""

# Step 2: Check .env file
Write-Host "🔑 Checking environment configuration..." -ForegroundColor Yellow
$envPath = ".\.env"
if (Test-Path $envPath) {
    $envContent = Get-Content $envPath -Raw
    if ($envContent -match "RAZORPAY_KEY_ID") {
        Write-Host "✅ Payment gateway configuration found in .env" -ForegroundColor Green
    }
    else {
        Write-Host "⚠️  Warning: RAZORPAY_KEY_ID not found in .env" -ForegroundColor Yellow
        Write-Host "   Please add your Razorpay credentials to backend\.env" -ForegroundColor Yellow
    }
}
else {
    Write-Host "❌ .env file not found in backend directory" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 3: Database setup information
Write-Host "🗄️  Database Setup" -ForegroundColor Yellow
Write-Host "   Option 1: Run SQL script directly:" -ForegroundColor White
Write-Host "   mysql -u root -p sme_finance < database\payment_schema.sql" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Option 2: Use Alembic migrations:" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Cyan
Write-Host "   alembic upgrade head" -ForegroundColor Cyan
Write-Host ""

# Step 4: Display next steps
Write-Host "✨ Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Get Razorpay test credentials:" -ForegroundColor White
Write-Host "      https://dashboard.razorpay.com/signup" -ForegroundColor Blue
Write-Host ""
Write-Host "   2. Update backend\.env with your keys:" -ForegroundColor White
Write-Host "      RAZORPAY_KEY_ID=rzp_test_xxxxx" -ForegroundColor Cyan
Write-Host "      RAZORPAY_KEY_SECRET=your_secret" -ForegroundColor Cyan
Write-Host "      RAZORPAY_WEBHOOK_SECRET=your_webhook_secret" -ForegroundColor Cyan
Write-Host ""
Write-Host "   3. Run database migration:" -ForegroundColor White
Write-Host "      mysql -u root -p sme_finance < ..\database\payment_schema.sql" -ForegroundColor Cyan
Write-Host ""
Write-Host "   4. Start the backend server:" -ForegroundColor White
Write-Host "      uvicorn app.main:app --reload" -ForegroundColor Cyan
Write-Host ""
Write-Host "   5. Test the API:" -ForegroundColor White
Write-Host "      http://localhost:8000/docs" -ForegroundColor Blue
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "   - Architecture: PAYMENT_ARCHITECTURE.md" -ForegroundColor White
Write-Host "   - Testing Guide: PAYMENT_TESTING_GUIDE.md" -ForegroundColor White
Write-Host "   - Implementation: PAYMENT_IMPLEMENTATION.md" -ForegroundColor White
Write-Host ""
Write-Host "🎉 Happy Coding!" -ForegroundColor Green

Set-Location ..
