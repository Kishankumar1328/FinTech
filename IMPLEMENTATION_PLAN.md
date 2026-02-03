# AI Financial Health Assessment Platform - Implementation Plan

## Mission
Build a production-ready AI Financial Health Assessment Platform for SMEs that converts messy financial data into clear, safe, and actionable business insights.

## Architecture
**Layered Architecture:**
1.  **Frontend Layer**: React.js + Tailwind CSS.
    *   User Interface for data upload, dashboard, and reports.
    *   Responsive and premium design.
2.  **API Layer**: Python FastAPI.
    *   RESTful endpoints.
    *   JWT Authentication.
    *   Request validation (Pydantic).
3.  **Service Layer**:
    *   **Financial Engine**: Deterministic calculations using pandas/numpy (Financial Health Score, Risk, etc.).
    *   **AI Service**: Interface with Ollama for textual insights and recommendations.
    *   **Data Ingestion**: Parsing CSV/XLSX/PDF.
4.  **Persistence Layer**: PostgreSQL (Encrypted).
    *   User data, financial records, audit logs.

## Tech Stack
*   **Frontend**: React (Vite), Tailwind CSS, Recharts/Chart.js.
*   **Backend**: Python 3.10+, FastAPI, PyJWT, Pandas, Numpy.
*   **Database**: PostgreSQL (SQLAlchemy + AsyncPG).
*   **AI**: Ollama (Interface).

## Step-by-Step Implementation

### Phase 1: Foundation & Backend Setup
1.  **Project Structure**: Initialize folders (`backend`, `frontend`).
2.  **Backend Core**: Setup FastAPI, CORS, Config, Security (JWT).
3.  **Database**: Define SQLAlchemy models (User, FinancialData, Report).
4.  **Financial Engine**: Implement `FinancialCalculator` class for deterministic metrics (Liquidity, Solvency, Profitability).
5.  **API Endpoints**:
    *   `/auth`: Login/Register.
    *   `/upload`: File upload (CSV/XLSX).
    *   `/assessment`: Trigger analysis and get results.

### Phase 2: AI & Business Logic
1.  **AI Integration**: Create an abstraction for Ollama.
    *   Prompt Engineering: "Explain this liquidity ratio of 1.2 to a non-finance person."
2.  **Data Processing**: Pandas scripts to clean and normalize input data.
3.  **Scoring Logic**: Implement the 0-100 scoring algorithm based on weighted metrics.

### Phase 3: Frontend Development
1.  **Setup**: Vite + React + Tailwind.
2.  **Design System**: Define colors (Premium Blue/Green/Dark mode), Typography (Inter).
3.  **Components**:
    *   `FileUpload`: Drag & drop area.
    *   `Dashboard`: Summary cards (Score, Risk).
    *   `Charts`: Trends (Revenue, Expenses).
    *   `InsightCard`: AI-generated text.
4.  **Pages**: Landing, Login, Dashboard, Report View.

### Phase 4: Polish & Security
1.  **Security Review**: Ensure JWT handling is secure, inputs are sanitized.
2.  **UI Polish**: Animations (Framer Motion), loading states.
3.  **Testing**: Verify "No Hallucination" rule for numbers.

## file Structure
```
/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── core/
│   │   ├── models/
│   │   ├── services/
│   │   └── api/
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   ├── index.html
│   └── tailwind.config.js
└── README.md
```
