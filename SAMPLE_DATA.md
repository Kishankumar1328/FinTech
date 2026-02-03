# Sample Financial Data for Testing

## Test Case 1: Healthy Retail Business
**Expected Score: 85-95 | Risk: Low**

```json
{
  "revenue": 500000,
  "net_profit": 100000,
  "current_assets": 300000,
  "current_liabilities": 100000,
  "total_debt": 100000,
  "total_equity": 400000,
  "industry": "Retail"
}
```

**Metrics:**
- Net Profit Margin: 20%
- Current Ratio: 3.0
- Debt to Equity: 0.25

---

## Test Case 2: Struggling Manufacturing Business
**Expected Score: 20-35 | Risk: High**

```json
{
  "revenue": 200000,
  "net_profit": 5000,
  "current_assets": 80000,
  "current_liabilities": 100000,
  "total_debt": 150000,
  "total_equity": 50000,
  "industry": "Manufacturing"
}
```

**Metrics:**
- Net Profit Margin: 2.5%
- Current Ratio: 0.8
- Debt to Equity: 3.0

---

## Test Case 3: Medium-Performing Tech Startup
**Expected Score: 55-70 | Risk: Medium**

```json
{
  "revenue": 350000,
  "net_profit": 35000,
  "current_assets": 150000,
  "current_liabilities": 100000,
  "total_debt": 120000,
  "total_equity": 150000,
  "industry": "Technology"
}
```

**Metrics:**
- Net Profit Margin: 10%
- Current Ratio: 1.5
- Debt to Equity: 0.8

---

## Test Case 4: Food & Beverage - Break-Even
**Expected Score: 40-55 | Risk: Medium-High**

```json
{
  "revenue": 300000,
  "net_profit": 15000,
  "current_assets": 120000,
  "current_liabilities": 110000,
  "total_debt": 180000,
  "total_equity": 100000,
  "industry": "Food & Beverage"
}
```

**Metrics:**
- Net Profit Margin: 5%
- Current Ratio: 1.09
- Debt to Equity: 1.8

---

## Test Case 5: Professional Services - Excellent
**Expected Score: 90-100 | Risk: Low**

```json
{
  "revenue": 750000,
  "net_profit": 200000,
  "current_assets": 400000,
  "current_liabilities": 150000,
  "total_debt": 80000,
  "total_equity": 500000,
  "industry": "Professional Services"
}
```

**Metrics:**
- Net Profit Margin: 26.7%
- Current Ratio: 2.67
- Debt to Equity: 0.16

---

## How to Use These Tests

### Via Frontend (Browser)
1. Open http://localhost:5173
2. Copy values from any test case above
3. Paste into the form
4. Click "Generate Assessment"

### Via API (curl)
```bash
curl -X POST "http://localhost:8000/api/v1/assessment/" \
  -H "Content-Type: application/json" \
  -d '{
    "revenue": 500000,
    "net_profit": 100000,
    "current_assets": 300000,
    "current_liabilities": 100000,
    "total_debt": 100000,
    "total_equity": 400000,
    "industry": "Retail"
  }'
```

### Via Python Test Script
```bash
cd backend
python test_engine.py
```

---

## Understanding the Scores

### Score Breakdown (0-100)
- **30 points**: Net Profit Margin
  - >20%: Full points
  - 10-20%: 70% of points
  - 0-10%: 40% of points
  
- **25 points**: Current Ratio (Liquidity)
  - >2.0: Full points
  - 1.5-2.0: 80% of points
  - 1.0-1.5: 50% of points
  
- **25 points**: Debt to Equity (Solvency)
  - <0.5: Full points
  - 0.5-1.0: 70% of points
  - 1.0-2.0: 40% of points
  
- **20 points**: Operating Cash Flow
  - >15%: Full points
  - 5-15%: 60% of points
  - 0-5%: 30% of points

### Risk Levels
- **Low Risk (80-100)**: Strong financial position
- **Medium Risk (50-79)**: Stable but room for improvement
- **High Risk (0-49)**: Needs immediate attention

---

## Industry Benchmarks (Reference)

| Industry | Avg Profit Margin | Avg Current Ratio | Avg D/E |
|----------|-------------------|-------------------|---------|
| Retail | 5-10% | 1.5-2.0 | 0.5-1.5 |
| Manufacturing | 8-15% | 1.2-1.8 | 0.8-2.0 |
| Technology | 15-25% | 2.0-3.0 | 0.3-1.0 |
| Food & Beverage | 3-8% | 1.0-1.5 | 1.0-2.5 |
| Professional Services | 20-35% | 2.5-4.0 | 0.2-0.8 |
| Healthcare | 10-18% | 1.8-2.5 | 0.5-1.2 |
| Construction | 5-12% | 1.3-2.0 | 1.0-2.0 |

*Note: These are approximate industry averages and may vary by region and business size.*
