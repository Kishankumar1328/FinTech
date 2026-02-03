# 👨‍💻 Developer Onboarding Guide

## Welcome to the SME Financial Health Assessment Platform!

This guide will help you get up and running as a developer on this project.

---

## 📚 What You're Building

A **production-ready AI-powered financial health assessment tool** that helps Small and Medium Enterprises (SMEs) understand their financial position through:
- Deterministic financial calculations (no AI hallucination)
- Natural language insights powered by Ollama
- Beautiful, premium UI with React + Tailwind
- Secure, scalable FastAPI backend

---

## 🎯 Your First Day

### 1. Read the Documentation (30 minutes)
Start with these files in order:
1. `README.md` - Project overview
2. `QUICKSTART.md` - Setup instructions
3. `PROJECT_SUMMARY.md` - Feature overview
4. `IMPLEMENTATION_PLAN.md` - Architecture details

### 2. Setup Your Environment (30 minutes)

#### Install Prerequisites
```powershell
# Check versions
python --version  # Should be 3.10+
node --version    # Should be 18+
psql --version    # Should be 14+

# If missing, install:
# - Python: https://python.org
# - Node.js: https://nodejs.org
# - PostgreSQL: https://postgresql.org
```

#### Setup Database
```powershell
# Start PostgreSQL
# Windows: Start from Services
# Mac: brew services start postgresql
# Linux: sudo systemctl start postgresql

# Create database
psql -U postgres
CREATE DATABASE sme_finance;
\q
```

#### Install Ollama (Optional)
```powershell
# Download from https://ollama.ai
# Install and run:
ollama pull mistral
ollama list  # Verify installation
```

### 3. Run the Application (15 minutes)

```powershell
# Clone or navigate to project
cd d:/HCLTech/FinTech

# One-command start
.\start-all.ps1

# Or manually:
# Terminal 1 - Backend
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

**Access Points:**
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

### 4. Test It Works (15 minutes)

#### Via Browser
1. Open http://localhost:5173
2. Enter sample data from `SAMPLE_DATA.md`
3. Click "Generate Assessment"
4. Verify you see a score, risk level, and insights

#### Via API
```bash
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

#### Run Tests
```powershell
cd backend
python test_engine.py
```

---

## 🗂️ Project Structure

```
FinTech/
├── backend/                    # Python FastAPI backend
│   ├── app/
│   │   ├── main.py            # Entry point
│   │   ├── core/
│   │   │   └── config.py      # Configuration
│   │   ├── services/
│   │   │   ├── financial_engine.py  # Core calculations
│   │   │   └── ai_service.py        # Ollama integration
│   │   └── api/
│   │       └── v1/
│   │           └── endpoints/
│   │               └── assessment.py  # API routes
│   ├── requirements.txt       # Python dependencies
│   ├── .env                   # Environment variables
│   └── test_engine.py         # Unit tests
│
├── frontend/                   # React + Tailwind frontend
│   ├── src/
│   │   ├── App.jsx            # Main component
│   │   ├── components/        # Reusable components
│   │   │   ├── ScoreGauge.jsx
│   │   │   ├── RiskBadge.jsx
│   │   │   ├── MetricsChart.jsx
│   │   │   └── InsightCard.jsx
│   │   ├── services/
│   │   │   └── api.js         # API client
│   │   └── index.css          # Tailwind styles
│   ├── package.json           # Node dependencies
│   └── .env                   # Environment variables
│
├── README.md                   # Main documentation
├── QUICKSTART.md              # Setup guide
├── PROJECT_SUMMARY.md         # Feature overview
├── DEPLOYMENT.md              # Production guide
├── SAMPLE_DATA.md             # Test data
└── start-all.ps1              # Startup script
```

---

## 🔧 Key Technologies

### Backend Stack
- **FastAPI**: Modern Python web framework
  - Async support
  - Auto-generated API docs
  - Type validation with Pydantic
  
- **Pandas/NumPy**: Financial calculations
  - Data manipulation
  - Statistical analysis
  
- **SQLAlchemy**: Database ORM
  - Async support (AsyncPG)
  - PostgreSQL integration
  
- **Ollama**: Local LLM
  - Mistral/Llama3 models
  - Privacy-first AI

### Frontend Stack
- **React 18**: UI framework
  - Hooks-based
  - Component architecture
  
- **Vite**: Build tool
  - Fast HMR
  - Optimized builds
  
- **Tailwind CSS**: Styling
  - Utility-first
  - Custom design system
  
- **Recharts**: Data visualization
  - Responsive charts
  - Customizable

---

## 💡 Understanding the Code

### Backend: How Financial Calculations Work

**File:** `backend/app/services/financial_engine.py`

```python
def calculate_health_score(self, metrics: dict) -> int:
    """
    Calculates a 0-100 score based on weighted metrics:
    - Net Profit Margin: 30%
    - Current Ratio: 25%
    - Debt to Equity: 25%
    - Operating Cash Flow: 20%
    """
    score = 0
    
    # Example: Net Profit Margin scoring
    npm = metrics.get("net_profit_margin", 0)
    if npm > 0.20:  # >20% is excellent
        score += 30  # Full points
    elif npm > 0.10:  # 10-20% is good
        score += 21  # 70% of points
    # ... and so on
    
    return int(min(100, max(0, score)))
```

**Key Principle:** All numbers are calculated deterministically. AI is NEVER used for calculations.

### Backend: How AI Integration Works

**File:** `backend/app/services/ai_service.py`

```python
async def generate_insights(self, financial_summary: dict, industry: str):
    """
    Sends financial metrics to Ollama for natural language explanation.
    """
    prompt = f"""
    You are a financial advisor for a {industry} business.
    
    Financial Health Score: {financial_summary['score']}/100
    Risk Level: {financial_summary['risk_level']}
    
    Task:
    1. Explain the risk level in simple terms
    2. Provide 3 actionable steps to improve
    3. Recommend a financial product
    
    Format as JSON: {{"risk_explanation": "...", "actions": [...], "recommendation": "..."}}
    """
    
    # Send to Ollama
    response = await client.post(f"{OLLAMA_URL}/api/generate", json={
        "model": "mistral",
        "prompt": prompt,
        "format": "json"
    })
    
    return response.json()
```

**Key Principle:** AI only explains and recommends. Never calculates.

### Frontend: Component Structure

**File:** `frontend/src/App.jsx`

```javascript
function App() {
  const [formData, setFormData] = useState({...});
  const [assessment, setAssessment] = useState(null);
  
  const handleSubmit = async (e) => {
    // 1. Collect form data
    // 2. Send to backend API
    const result = await assessmentService.createAssessment(payload);
    // 3. Display results
    setAssessment(result);
  };
  
  return (
    <div>
      {!assessment ? <Form /> : <Results />}
    </div>
  );
}
```

**Key Components:**
- `ScoreGauge`: Animated circular score display
- `RiskBadge`: Color-coded risk indicator
- `MetricsChart`: Bar chart comparison
- `InsightCard`: AI-generated insights

---

## 🎨 Design System

### Colors
```javascript
// Primary (Blue)
primary-500: #0ea5e9  // Main brand color
primary-600: #0284c7  // Hover states

// Status Colors
success-500: #10b981  // Low risk
warning-500: #f59e0b  // Medium risk
danger-500: #ef4444   // High risk

// Background
slate-900: #0f172a    // Dark background
slate-800: #1e293b    // Card background
```

### Typography
```css
font-family: 'Inter', sans-serif;

/* Headings */
h1: 3rem (48px), font-bold
h2: 2rem (32px), font-bold
h3: 1.5rem (24px), font-semibold

/* Body */
p: 1rem (16px), font-normal
```

### Spacing
```javascript
// Tailwind spacing scale
p-4: 1rem (16px)
p-6: 1.5rem (24px)
p-8: 2rem (32px)

gap-4: 1rem between items
gap-6: 1.5rem between sections
```

---

## 🔍 Common Tasks

### Adding a New Financial Metric

1. **Update the calculation** (`backend/app/services/financial_engine.py`):
```python
def calculate_health_score(self, metrics: dict) -> int:
    # Add your new metric
    roi = metrics.get("return_on_investment", 0)
    if roi > 0.15:
        score += 10  # Add weight
```

2. **Update the API model** (`backend/app/api/v1/endpoints/assessment.py`):
```python
class FinancialInput(BaseModel):
    # ... existing fields
    return_on_investment: float  # Add new field
```

3. **Update the frontend form** (`frontend/src/App.jsx`):
```javascript
<input
  type="number"
  name="return_on_investment"
  value={formData.return_on_investment}
  onChange={handleChange}
  className="input-field"
  placeholder="e.g., 0.15"
/>
```

### Adding a New Component

1. **Create component file** (`frontend/src/components/MyComponent.jsx`):
```javascript
import React from 'react';

const MyComponent = ({ data }) => {
  return (
    <div className="card p-6">
      {/* Your component JSX */}
    </div>
  );
};

export default MyComponent;
```

2. **Import in App.jsx**:
```javascript
import MyComponent from './components/MyComponent';

// Use it
<MyComponent data={assessment.myData} />
```

### Modifying the AI Prompt

**File:** `backend/app/services/ai_service.py`

```python
prompt = f"""
You are a financial advisor...

NEW INSTRUCTION: Also provide a cash flow forecast for the next 6 months.

Format as JSON: {{
    "risk_explanation": "...",
    "actions": [...],
    "recommendation": "...",
    "forecast": "..."  # Add new field
}}
"""
```

---

## 🧪 Testing Your Changes

### Backend Testing
```powershell
# Run unit tests
cd backend
python test_engine.py

# Test API endpoint
curl -X POST "http://localhost:8000/api/v1/assessment/" \
  -H "Content-Type: application/json" \
  -d @test_data.json

# Check API docs
# Open http://localhost:8000/docs
```

### Frontend Testing
```powershell
# Start dev server
cd frontend
npm run dev

# Build for production (test for errors)
npm run build

# Preview production build
npm run preview
```

### Manual Testing Checklist
- [ ] Form validation works
- [ ] API call succeeds
- [ ] Score displays correctly
- [ ] Charts render properly
- [ ] AI insights appear
- [ ] Responsive on mobile
- [ ] No console errors

---

## 🐛 Debugging Tips

### Backend Issues

**Problem:** "Module not found"
```powershell
# Ensure virtual environment is activated
.\venv\Scripts\Activate.ps1

# Reinstall dependencies
pip install -r requirements.txt
```

**Problem:** "Database connection failed"
```powershell
# Check PostgreSQL is running
psql -U postgres -c "SELECT 1"

# Verify DATABASE_URL in .env
echo $env:DATABASE_URL
```

**Problem:** "Ollama not responding"
```powershell
# Check Ollama status
curl http://localhost:11434/api/tags

# Restart Ollama service
# (Restart the Ollama application)
```

### Frontend Issues

**Problem:** "Cannot find module"
```powershell
# Clear node_modules and reinstall
rm -rf node_modules
npm install
```

**Problem:** "API call fails"
```javascript
// Check VITE_API_URL in .env
console.log(import.meta.env.VITE_API_URL);

// Verify backend is running
curl http://localhost:8000/
```

**Problem:** "Styles not applying"
```powershell
# Rebuild Tailwind
npm run dev

# Check tailwind.config.js content paths
```

---

## 📖 Learning Resources

### FastAPI
- Official Docs: https://fastapi.tiangolo.com
- Tutorial: https://fastapi.tiangolo.com/tutorial/
- Async Guide: https://fastapi.tiangolo.com/async/

### React
- Official Docs: https://react.dev
- Hooks Reference: https://react.dev/reference/react
- Vite Guide: https://vitejs.dev/guide/

### Tailwind CSS
- Official Docs: https://tailwindcss.com/docs
- Cheat Sheet: https://nerdcave.com/tailwind-cheat-sheet
- Components: https://tailwindui.com

### Financial Metrics
- Investopedia: https://investopedia.com
- Financial Ratios Guide: https://corporatefinanceinstitute.com

---

## 🤝 Contributing Guidelines

### Code Style

**Python (Backend)**
```python
# Use type hints
def calculate_score(metrics: dict) -> int:
    pass

# Docstrings for functions
def my_function():
    """
    Brief description.
    
    Args:
        param1: Description
        
    Returns:
        Description
    """
    pass

# Follow PEP 8
# Use black for formatting
```

**JavaScript (Frontend)**
```javascript
// Use const/let, not var
const myVar = 'value';

// Arrow functions for components
const MyComponent = ({ prop }) => {
  return <div>{prop}</div>;
};

// Destructure props
const { score, risk } = assessment;

// Use meaningful names
const handleSubmit = () => { /* ... */ };
```

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes and commit
git add .
git commit -m "feat: add new financial metric"

# Push and create PR
git push origin feature/my-feature
```

### Commit Messages
```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Format code
refactor: Refactor code
test: Add tests
chore: Update dependencies
```

---

## 🎯 Your First Contribution

### Easy Tasks for Beginners
1. **Add a new industry** to the dropdown
2. **Improve error messages** in the form
3. **Add a new color theme** option
4. **Write more test cases** in `test_engine.py`
5. **Improve documentation** with examples

### Medium Tasks
1. **Add CSV file upload** functionality
2. **Create a PDF export** feature
3. **Add historical data** comparison
4. **Implement user authentication**
5. **Add more chart types**

### Advanced Tasks
1. **Integrate a banking API** (Plaid)
2. **Add machine learning** predictions
3. **Implement real-time** updates
4. **Add multi-language** support
5. **Build a mobile app** version

---

## 📞 Getting Help

### Resources
1. **Documentation**: Check all .md files in the project
2. **API Docs**: http://localhost:8000/docs
3. **Code Comments**: Read inline comments
4. **Sample Data**: Use `SAMPLE_DATA.md` for testing

### Common Questions

**Q: How do I add a new API endpoint?**
A: Create a new function in `backend/app/api/v1/endpoints/` and register it in `api.py`

**Q: How do I customize the UI colors?**
A: Edit `frontend/tailwind.config.js` and `frontend/src/index.css`

**Q: Can I use a different AI model?**
A: Yes! Change `OLLAMA_MODEL` in `backend/.env` (e.g., llama3, qwen2.5)

**Q: How do I deploy to production?**
A: See `DEPLOYMENT.md` for detailed instructions

---

## ✅ Onboarding Checklist

- [ ] Read all documentation
- [ ] Setup development environment
- [ ] Run the application locally
- [ ] Test with sample data
- [ ] Understand project structure
- [ ] Review key technologies
- [ ] Make a small code change
- [ ] Run tests successfully
- [ ] Create your first commit
- [ ] Ask questions if stuck

---

**Welcome to the team! Happy coding! 🚀**

*If you have questions, refer to the documentation or reach out to the team.*
