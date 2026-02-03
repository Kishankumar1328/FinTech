# 🚀 Quick Start Guide

## Prerequisites Checklist
- [ ] Python 3.10+ installed
- [ ] Node.js 18+ installed
- [ ] PostgreSQL 14+ installed and running
- [ ] Ollama installed (optional, for AI features)

## 5-Minute Setup

### Step 1: Database Setup (2 minutes)
```powershell
# Open PostgreSQL command line
psql -U postgres

# Create database
CREATE DATABASE sme_finance;

# Exit
\q
```

### Step 2: Install Ollama (Optional - 2 minutes)
```powershell
# Download from https://ollama.ai and install

# Pull the model
ollama pull mistral

# Verify
ollama list
```

### Step 3: Start the Application (1 minute)
```powershell
# Navigate to project directory
cd d:/HCLTech/FinTech

# Run the master startup script
.\start-all.ps1
```

This will:
- Create Python virtual environment
- Install all backend dependencies
- Install all frontend dependencies
- Start backend on http://localhost:8000
- Start frontend on http://localhost:5173

### Step 4: Test It!
1. Open browser to http://localhost:5173
2. Enter sample data:
   - Revenue: 500000
   - Net Profit: 75000
   - Current Assets: 200000
   - Current Liabilities: 100000
   - Total Debt: 150000
   - Total Equity: 250000
   - Industry: Retail
3. Click "Generate Assessment"
4. View your results!

## Manual Setup (if scripts don't work)

### Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend
```powershell
cd frontend
npm install
npm run dev
```

## Troubleshooting

**"Database connection failed"**
- Ensure PostgreSQL is running
- Check credentials in `backend/.env`
- Default: postgres/postgres@localhost:5432

**"AI insights not working"**
- Ollama is optional
- App will show fallback insights without it
- To enable: Install Ollama and run `ollama pull mistral`

**"Port already in use"**
- Backend: Change port in start script (default: 8000)
- Frontend: Change in vite.config.js (default: 5173)

## Next Steps
- Read the full README.md for architecture details
- Explore the API docs at http://localhost:8000/docs
- Customize the scoring algorithm in `backend/app/services/financial_engine.py`
- Modify the UI in `frontend/src/App.jsx`

---
**Need help? Check the main README.md for detailed documentation.**
