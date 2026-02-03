# AI Financial Health Assessment Platform for SMEs

A production-ready AI-powered financial health assessment tool that helps Small and Medium Enterprises (SMEs) understand their financial position and get actionable insights.

## 🎯 Features

- **Financial Health Score (0-100)**: Deterministic calculation based on key financial metrics
- **Risk Assessment**: Low/Medium/High risk classification
- **AI-Powered Insights**: Natural language explanations using Ollama (Mistral/Llama3/Qwen)
- **Advanced Features**: Working Capital Optimization, 6-Month Forecasting, and Tax Compliance
- **Data Ingestion**: Support for CSV and XLSX file uploads
- **Mock Integrations**: Banking and GST API simulators for real-time data flow
- **PDF Reports**: Professional financial audit reports generated on-demand
- **Multilingual Support**: Intelligence delivered in English and Hindi
- **Premium UI**: Modern, responsive design with smooth animations
- **Secure**: JWT readiness, encrypted database, input validation

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   React     │─────▶│   FastAPI    │─────▶│ PostgreSQL  │
│  Frontend   │      │   Backend    │      │  Database   │
└─────────────┘      └──────┬───────┘      └─────────────┘
                            │
                            ▼
                     ┌─────────────┐
                     │   Ollama    │
                     │  (AI LLM)   │
                     └─────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **React** (Vite)
- **Tailwind CSS** (Premium styling)
- **Recharts** (Data visualization)
- **Axios** (API communication)

### Backend
- **Python 3.10+**
- **FastAPI** (REST API)
- **SQLAlchemy** (ORM)
- **Pandas & NumPy** (Financial calculations)
- **PyJWT** (Authentication)

### Database
- **PostgreSQL** (Production-ready)

### AI
- **Ollama** (Local LLM - Mistral/Llama3/Qwen2.5)

## 📋 Prerequisites

1. **Python 3.10+**
2. **Node.js 18+** and npm
3. **PostgreSQL 14+**
4. **Ollama** (for AI features)

## 🚀 Quick Start

### 1. Clone and Setup

```bash
cd d:/HCLTech/FinTech
```

### 2. Database Setup

```bash
# Install PostgreSQL and create database
psql -U postgres
CREATE DATABASE sme_finance;
\q
```

### 3. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: `http://localhost:8000`
API docs at: `http://localhost:8000/docs`

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend will be available at: `http://localhost:5173`

### 5. Ollama Setup (Optional - for AI Insights)

```bash
# Install Ollama from https://ollama.ai

# Pull the Mistral model
ollama pull mistral

# Verify it's running
ollama list
```

If Ollama is not running, the app will still work but will show fallback insights instead of AI-generated ones.

## 📊 Usage

1. Open `http://localhost:5173` in your browser
2. Enter your financial data:
   - Total Revenue
   - Net Profit
   - Current Assets
   - Current Liabilities
   - Total Debt
   - Total Equity
   - Industry Type
3. Click "Generate Assessment"
4. View your:
   - Financial Health Score
   - Risk Level
   - Key Metrics Comparison
   - AI-Powered Insights & Recommendations

## 🔒 Security Features

- ✅ JWT-based authentication (ready for expansion)
- ✅ Input validation with Pydantic
- ✅ CORS configuration
- ✅ PostgreSQL with encrypted connections
- ✅ Environment-based configuration
- ✅ No AI hallucination for numbers (deterministic calculations)

## 📁 Project Structure

```
FinTech/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── core/
│   │   │   └── config.py        # Configuration
│   │   ├── services/
│   │   │   ├── financial_engine.py  # Deterministic calculations
│   │   │   └── ai_service.py        # Ollama integration
│   │   └── api/
│   │       └── v1/
│   │           └── endpoints/
│   │               └── assessment.py  # API endpoints
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ScoreGauge.jsx
│   │   │   ├── RiskBadge.jsx
│   │   │   ├── MetricsChart.jsx
│   │   │   └── InsightCard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── .env
└── README.md
```

## 🎨 Design Philosophy

- **Premium First**: Rich gradients, smooth animations, modern typography
- **User-Centric**: Non-technical language, clear explanations
- **Trust & Transparency**: No number hallucination, deterministic calculations
- **Responsive**: Works on desktop, tablet, and mobile

## 🧪 Testing

### Test the Backend API

```bash
# Using curl
curl -X POST "http://localhost:8000/api/v1/assessment/" \
  -H "Content-Type: application/json" \
  -d '{
    "revenue": 500000,
    "net_profit": 75000,
    "current_assets": 200000,
    "current_liabilities": 100000,
    "total_debt": 150000,
    "total_equity": 250000,
    "industry": "Retail"
  }'
```

### Sample Test Data

**Healthy Business:**
- Revenue: $500,000
- Net Profit: $100,000 (20% margin)
- Current Assets: $300,000
- Current Liabilities: $100,000 (Ratio: 3.0)
- Total Debt: $100,000
- Total Equity: $400,000 (D/E: 0.25)
- Expected Score: ~85-95 (Low Risk)

**Struggling Business:**
- Revenue: $200,000
- Net Profit: $5,000 (2.5% margin)
- Current Assets: $80,000
- Current Liabilities: $100,000 (Ratio: 0.8)
- Total Debt: $150,000
- Total Equity: $50,000 (D/E: 3.0)
- Expected Score: ~20-35 (High Risk)

## 🔧 Configuration

### Backend (.env)
```env
DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/sme_finance
SECRET_KEY=your-secret-key
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=mistral
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000/api/v1
```

## 📈 Future Enhancements

- [x] CSV/XLSX file upload
- [x] PDF report generation
- [x] Multi-language support (English/Hindi)
- [x] 6-Month Financial Forecasting
- [x] Working Capital Optimization
- [x] Tax Compliance Check
- [x] Mock Banking & GST Integration
- [ ] Historical trend analysis
- [ ] Multi-user authentication roles
- [ ] Production Banking API (Plaid)
- [ ] Mobile app (React Native)

## 🤝 Contributing

This is a production-ready MVP. For enhancements:
1. Follow the layered architecture
2. Keep financial calculations deterministic
3. Use AI only for explanations
4. Maintain security standards
5. Write tests for critical paths

## 📄 License

Proprietary - HCLTech FinTech Division

## 🆘 Troubleshooting

**Backend won't start:**
- Check PostgreSQL is running
- Verify database credentials in `.env`
- Ensure Python 3.10+ is installed

**Frontend shows connection error:**
- Verify backend is running on port 8000
- Check CORS settings in `backend/app/core/config.py`

**AI insights not working:**
- Install Ollama: `https://ollama.ai`
- Pull model: `ollama pull mistral`
- Verify Ollama is running: `ollama list`

**Numbers seem wrong:**
- All calculations are deterministic
- Check input data for accuracy
- Review `financial_engine.py` scoring logic

---

**Built with ❤️ for SMEs who deserve better financial tools**
