from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db, AsyncSessionLocal
from app.core.cache import cache
from app.services.job_service import job_service
from app.services.financial_engine import financial_engine
from app.models.models import Assessment
from sqlalchemy import select
from typing import Dict, Any
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/dashboard/summary")
async def get_dashboard_summary(business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """Fast dashboard summary endpoint with aggressive Redis caching."""
    cache_key = f"dashboard:summary:{business_id}"
    
    # 1. Check cache first
    cached_data = await cache.get(cache_key)
    if cached_data:
        return cached_data

    # 2. Try to fetch latest assessment for this business
    result = await db.execute(
        select(Assessment)
        .where(Assessment.business_id == business_id)
        .order_by(Assessment.created_at.desc())
        .limit(1)
    )
    latest_assessment = result.scalars().first()

    # 3. Default (Static) data as base template
    data = {
        "kpis": [
            {"id": "revenue", "title": "Total Revenue", "value": "$12.8M", "trend": "+14.2% accuracy", "isPositive": True, "type": "blue"},
            {"id": "profit", "title": "Net Profit", "value": "$2.4M", "trend": "+2.1% growth", "isPositive": True, "type": "purple"},
            {"id": "cash", "title": "Cash Balance", "value": "$4.2M", "trend": "-4.5% burn", "isPositive": False, "type": "teal"},
            {"id": "performance", "title": "Performance Index", "value": "94.8%", "trend": "+0.8pts variance", "isPositive": True, "type": "amber"},
        ],
        "growthChart": [
            {"name": "Aug", "revenue": 4200, "profit": 1200},
            {"name": "Sep", "revenue": 5800, "profit": 1800},
            {"name": "Oct", "revenue": 5100, "profit": 1500},
            {"name": "Nov", "revenue": 7200, "profit": 2400},
            {"name": "Dec", "revenue": 6800, "profit": 2100},
            {"name": "Jan", "revenue": 8500, "profit": 3200},
        ],
        "distribution": [
            {"name": "OpEx", "value": 45, "color": "#3b82f6"},
            {"name": "Payroll", "value": 30, "color": "#8b5cf6"},
            {"name": "S&M", "value": 15, "color": "#14b8a6"},
            {"name": "Other", "value": 10, "color": "#f59e0b"},
        ],
        "insights": [
            {"title": "Tax Strategy Optimization", "effect": "+12pts", "status": "Available Now", "color": "purple"},
            {"title": "OpEx Conversion Growth", "effect": "8.4%", "status": "In Progress", "color": "blue"},
            {"title": "Cash Flow Seasonal Shield", "effect": "Protected", "status": "Active", "color": "green"}
        ],
        "financial_forecasting": {
            "forecast": [
                {"month": "Feb", "projected_revenue": 8500, "projected_profit": 3200},
                {"month": "Mar", "projected_revenue": 9200, "projected_profit": 3500},
                {"month": "Apr", "projected_revenue": 8800, "projected_profit": 3100},
                {"month": "May", "projected_revenue": 10500, "projected_profit": 4200},
                {"month": "Jun", "projected_revenue": 11200, "projected_profit": 4600},
                {"month": "Jul", "projected_revenue": 12500, "projected_profit": 5200}
            ]
        },
        "tax_compliance_check": {
            "estimated_tax_liability": {
                "gst": 124500,
                "income_tax": 86200
            },
            "compliance_status": "Likely Compliant"
        },
        "score": 84,
        "risk_level": "Low",
        "risk_explanation": "Your business demonstrates institutional-grade stability.",
        "metrics": {
            "revenue": 12800000,
            "net_profit": 2400000,
            "net_profit_margin": 0.187,
            "current_ratio": 2.4,
            "debt_to_equity": 0.45
        },
        "score_breakdown": {
            "net_profit_margin": {"weight": 30, "score": 28, "reason": "Excellent margin"},
            "current_ratio": {"weight": 25, "score": 24, "reason": "Strong liquidity"},
            "debt_to_equity": {"weight": 25, "score": 20, "reason": "Low leverage"},
            "operating_cash_flow": {"weight": 20, "score": 12, "reason": "Good cash flow"}
        },
        "industry_benchmark": {
            "name": "General",
            "npm": 0.10,
            "cr": 1.5,
            "de": 1.0
        },
        "ai_insights": {
            "risk_explanation": "Healthy profit levels detected.",
            "actions": ["Strategy 1", "Strategy 2", "Strategy 3"],
            "recommendation": "Growth capital credit"
        },
        "assumptions": ["Revenue projected from trailing data"],
        "timestamp": "2026-02-03T10:00:00Z"
    }

    # 4. Inject dynamic data if available
    if latest_assessment:
        try:
            res = latest_assessment.results or {}
            ai = latest_assessment.ai_insights or {}
            
            # Update KPIs
            if "metrics" in res:
                metrics = res["metrics"]
                data["kpis"][0]["value"] = f"${metrics.get('revenue', 0)/1e6:.1f}M"
                data["kpis"][1]["value"] = f"${metrics.get('net_profit', 0)/1e6:.1f}M"
                
                # Update growthChart (last point represents latest data)
                data["growthChart"][-1]["revenue"] = metrics.get('revenue', 0) / 1000 # to K
                data["growthChart"][-1]["profit"] = metrics.get('net_profit', 0) / 1000 # to K
             
            data["kpis"][3]["value"] = f"{latest_assessment.score}%"
            
            # Update charts and other sections
            data["score"] = latest_assessment.score
            data["risk_level"] = res.get("risk_level", data["risk_level"])
            data["risk_explanation"] = res.get("risk_explanation", data["risk_explanation"])
            data["metrics"] = res.get("metrics", data["metrics"])
            data["score_breakdown"] = res.get("score_breakdown", data["score_breakdown"])
            data["industry_benchmark"] = res.get("industry_benchmark", data["industry_benchmark"])
            data["financial_forecasting"] = res.get("financial_forecasting", data["financial_forecasting"])
            data["tax_compliance_check"] = res.get("tax_compliance_check", data["tax_compliance_check"])
            data["ai_insights"] = ai
            
            if isinstance(ai, dict) and "actions" in ai:
                data["insights"] = [
                    {"title": act, "effect": "+15%", "status": "Active", "color": "blue"}
                    for act in ai["actions"][:3]
                ]
        except Exception as e:
            logger.error(f"Error injecting dynamic dashboard data: {e}")
            # Fallback to defaults already in 'data'
    
    # 5. Save to cache
    await cache.set(cache_key, data, expire=300) # 5 min cache for dashboard
    return data

@router.get("/health-score")
async def get_health_score(business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """Async health score with scenario-aware caching."""
    cache_key = f"health:score:{business_id}"
    cached_data = await cache.get(cache_key)
    if cached_data:
        return cached_data

    # 2. Try to fetch latest assessment
    result = await db.execute(
        select(Assessment)
        .where(Assessment.business_id == business_id)
        .order_by(Assessment.created_at.desc())
        .limit(1)
    )
    latest = result.scalars().first()

    if latest:
        sb = latest.results["score_breakdown"]
        metrics_list = []
        color_map = {
            "net_profit_margin": "brand-green",
            "current_ratio": "brand-blue",
            "debt_to_equity": "brand-amber",
            "operating_cash_flow": "brand-purple",
            "revenue": "brand-teal"
        }
        
        for key, val in sb.items():
            metrics_list.append({
                "label": key.replace('_', ' ').title(),
                "score": val["score"] * (100 // val["weight"]) if val["weight"] > 0 else 0,
                "weight": val["weight"],
                "desc": val["reason"],
                "color": color_map.get(key, "brand-blue")
            })
            
        data = {
            "score": latest.score,
            "riskLevel": latest.results["risk_level"],
            "metrics": metrics_list
        }
        await cache.set(cache_key, data, expire=600)
        return data

    # 3. Fallback to default template
    metrics = {
        "score": 84,
        "riskLevel": "Low",
        "metrics": [
            {"label": "Net Profit Margin", "score": 82, "weight": 30, "desc": "Your 18.4% margin is 5.2% above industry median.", "color": "brand-green"},
            {"label": "Current Ratio", "score": 94, "weight": 25, "desc": "Highest asset liquidity coverage in your peer group.", "color": "brand-blue"},
            {"label": "Debt-to-Equity", "score": 45, "weight": 20, "desc": "Leverage is slightly higher than regional safety norms.", "color": "brand-amber"},
            {"label": "Cash Runway", "score": 68, "weight": 15, "desc": "Current burn rate allows for 14.2 months of operation.", "color": "brand-purple"},
            {"label": "Revenue Growth", "score": 88, "weight": 10, "desc": "YoY growth remains in the top 10th percentile.", "color": "brand-teal"},
        ]
    }
    
    await cache.set(cache_key, metrics, expire=600)
    return metrics

@router.get("/forecast")
async def get_forecast(scenario: str = "Realistic", business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """Prediction engine simulation for specific scenarios."""
    # Try to fetch latest assessment for base data
    result = await db.execute(
        select(Assessment)
        .where(Assessment.business_id == business_id)
        .order_by(Assessment.created_at.desc())
        .limit(1)
    )
    latest = result.scalars().first()
    
    base_data = [
        {"month": "Aug", "revenue": 4200, "cash": 8000, "isForecast": False},
        {"month": "Sep", "revenue": 5800, "cash": 9500, "isForecast": False},
        {"month": "Oct", "revenue": 5100, "cash": 8800, "isForecast": False},
        {"month": "Nov", "revenue": 7200, "cash": 11200, "isForecast": False},
        {"month": "Dec", "revenue": 6800, "cash": 10500, "isForecast": False},
        {"month": "Jan", "revenue": 8500, "cash": 12800, "isForecast": False},
        {"month": "Feb", "revenue": 9200, "cash": 14200, "isForecast": True},
        {"month": "Mar", "revenue": 10500, "cash": 16000, "isForecast": True}
    ]
    
    if latest:
        # Update last historical point with real revenue
        base_data[5]["revenue"] = latest.results["metrics"]["revenue"] / 1000 # to K
        # Update forecast points based on real data
        base_data[6]["revenue"] = (latest.results["metrics"]["revenue"] * 1.08) / 1000
        base_data[7]["revenue"] = (latest.results["metrics"]["revenue"] * 1.15) / 1000

    return {
        "baseData": base_data,
        "scenarios": {
            "Realistic": {"multiplier": 1.0, "growth": "+12%", "risk": "Low", "color": "#3b82f6", "colorClass": "blue"},
            "Aggressive": {"multiplier": 1.4, "growth": "+28%", "risk": "Medium", "color": "#8b5cf6", "colorClass": "purple"},
            "Conservative": {"multiplier": 0.8, "growth": "-5%", "risk": "Low", "color": "#14b8a6", "colorClass": "teal"}
        }
    }

@router.get("/cash-flow")
async def get_cash_flow_dynamics(business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """Fetch dynamic cash flow metrics and velocity."""
    result = await db.execute(
        select(Assessment)
        .where(Assessment.business_id == business_id)
        .order_by(Assessment.created_at.desc())
        .limit(1)
    )
    latest = result.scalars().first()
    
    # Defaults
    data = {
        "kpis": [
            { "label": 'Net Cash Flow', "value": '+$10.5K', "trend": '↑ 42%', "icon": "Zap", "color": 'brand-green' },
            { "label": 'Op. Inflow', "value": '$22.5K', "trend": '↑ 34%', "icon": "TrendingUp", "color": 'brand-blue' },
            { "label": 'Avg Payout Cycle', "value": '18 Days', "trend": '↓ 2.4d', "icon": "Calendar", "color": 'brand-amber' }
        ],
        "cashData": [
            { "name": 'Aug', "inflow": 12000, "outflow": 8500, "net": 3500 },
            { "name": 'Sep', "inflow": 15800, "outflow": 11200, "net": 4600 },
            { "name": 'Oct', "inflow": 14100, "outflow": 13500, "net": 600 },
            { "name": 'Nov', "inflow": 19200, "outflow": 14000, "net": 5200 },
            { "name": 'Dec', "inflow": 16800, "outflow": 15500, "net": 1300 },
            { "name": 'Jan', "inflow": 22500, "outflow": 12000, "net": 10500 },
        ],
        "distribution": [
            { "label": 'Inventory Assets', "value": 45000, "color": '#3b82f6', "colorClass": 'brand-blue' },
            { "label": 'Pending Receivables', "value": 28000, "color": '#f59e0b', "colorClass": 'brand-amber' },
            { "label": 'Statutory Reserves', "value": 12000, "color": '#8b5cf6', "colorClass": 'brand-purple' },
        ]
    }
    
    if latest:
        res = latest.results
        rev_k = res["metrics"]["revenue"] / 1000
        # Dynamic Inflow (approx 90% of revenue for mock)
        inflow = rev_k * 0.95
        data["kpis"][1]["value"] = f"${inflow:.1f}K"
        # Dynamic Net (approx 15% of revenue)
        net = res["metrics"]["net_profit"] / 1000
        data["kpis"][0]["value"] = f"{'+' if net >= 0 else ''}${net:.1f}K"
        
        # Update chart last point
        data["cashData"][-1] = {
            "name": "Live",
            "inflow": inflow * 1000,
            "outflow": (inflow - net) * 1000,
            "net": net * 1000
        }
        
        # Asset liquidity based on current assets
        ca = res["metrics"]["current_assets"]
        data["distribution"][0]["value"] = ca * 0.5
        data["distribution"][1]["value"] = ca * 0.3
        data["distribution"][2]["value"] = ca * 0.2

    return data

@router.get("/expenses")
async def get_expense_intelligence(business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """Granular expenditure breakdown with caching."""
    cache_key = f"expenses:analysis:{business_id}"
    cached_data = await cache.get(cache_key)
    if cached_data:
        return cached_data

    result = await db.execute(
        select(Assessment)
        .where(Assessment.business_id == business_id)
        .order_by(Assessment.created_at.desc())
        .limit(1)
    )
    latest = result.scalars().first()
    
    # Defaults
    data = {
        "kpis": [
            { "label": 'Total OpEx', "value": '$240.2K', "trend": '-12.4%', "status": 'brand-green', "icon": "DollarSign" },
            { "label": 'Burn Rate', "value": '$8.2K/d', "trend": 'Stable', "status": 'brand-blue', "icon": "TrendingDown" },
            { "label": 'Efficiency Index', "value": '42.8%', "trend": '+4.1%', "status": 'brand-teal', "icon": "Target" },
            { "label": 'Unbudgeted Delta', "value": '$2.1K', "trend": 'Critical', "status": 'brand-red', "icon": "AlertTriangle" }
        ],
        "expenseData": [
            { "name": 'Payroll', "value": 120000, "color": '#3b82f6', "colorClass": 'brand-blue', "trend": '+2.4%' },
            { "name": 'OpEx', "value": 45000, "color": '#10b981', "colorClass": 'brand-green', "trend": '-8.1%' },
            { "name": 'Marketing', "value": 35000, "color": '#f59e0b', "colorClass": 'brand-amber', "trend": '+14%' },
            { "name": 'Technology', "value": 28000, "color": '#8b5cf6', "colorClass": 'brand-purple', "trend": '+1.2%' },
            { "name": 'Legal/Audit', "value": 12000, "color": '#14b8a6', "colorClass": 'brand-teal', "trend": 'Stable' },
        ],
        "monthlyTrend": [
            { "month": 'Aug', "amount": 245000 },
            { "month": 'Sep', "amount": 258000 },
            { "month": 'Oct', "amount": 231000 },
            { "month": 'Nov', "amount": 292000 },
            { "month": 'Dec', "amount": 268000 },
            { "month": 'Jan', "amount": 240000 },
        ]
    }
    
    if latest:
        res = latest.results
        metrics = res["metrics"]
        total_exp = metrics["total_liabilities"] # Mocking total expenses for now
        if total_exp == 0: total_exp = 350000
        
        data["kpis"][0]["value"] = f"${total_exp / 1000:.1f}K"
        data["kpis"][1]["value"] = f"${(total_exp / 30) / 1000:.1f}K/d"
        data["kpis"][2]["value"] = f"{res['score'] / 2 + 10:.1f}%"
        
        # Distribution
        data["expenseData"][0]["value"] = total_exp * 0.5
        data["expenseData"][1]["value"] = total_exp * 0.2
        data["expenseData"][2]["value"] = total_exp * 0.15
        data["expenseData"][3]["value"] = total_exp * 0.1
        data["expenseData"][4]["value"] = total_exp * 0.05
        
        # Trend
        data["monthlyTrend"][-1]["amount"] = total_exp

    await cache.set(cache_key, data, expire=3600)
    return data

@router.get("/benchmark")
async def get_market_intelligence(business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """Competitive benchmarking data with caching."""
    cache_key = f"benchmark:data:{business_id}"
    cached_data = await cache.get(cache_key)
    if cached_data:
        return cached_data

    result = await db.execute(
        select(Assessment)
        .where(Assessment.business_id == business_id)
        .order_by(Assessment.created_at.desc())
        .limit(1)
    )
    latest = result.scalars().first()
    
    data = {
        "radarData": [
            { "subject": 'Margin', "A": 120, "B": 110 },
            { "subject": 'Liquidity', "A": 98, "B": 130 },
            { "subject": 'Burn', "A": 86, "B": 130 },
            { "subject": 'Growth', "A": 99, "B": 100 },
            { "subject": 'Leverage', "A": 85, "B": 90 },
            { "subject": 'Stability', "A": 65, "B": 85 },
        ],
        "barData": [
            { "name": 'You', "value": 84 },
            { "name": 'Avg', "value": 62 },
            { "name": 'Top 10%', "value": 91 },
            { "name": 'Peers', "value": 58 },
        ],
        "globalRank": "TOP 12.4%"
    }
    
    if latest:
        score = latest.results["score"]
        data["barData"][0]["value"] = score
        data["globalRank"] = f"TOP {(100 - score) * 0.8:.1f}%"
        
        # Radar adjustments
        data["radarData"][0]["B"] = score + 20
        data["radarData"][1]["B"] = score + 10
        data["radarData"][5]["B"] = score

    await cache.set(cache_key, data, expire=3600)
    return data

@router.get("/recommendations")
async def get_recommendations(business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """AI-generated strategy recommendations with caching."""
    cache_key = f"recommendations:list:{business_id}"
    cached_data = await cache.get(cache_key)
    if cached_data:
        return cached_data

    result = await db.execute(
        select(Assessment)
        .where(Assessment.business_id == business_id)
        .order_by(Assessment.created_at.desc())
        .limit(1)
    )
    latest = result.scalars().first()
    
    recs = [
        {
            "id": 1,
            "title": 'Accounts Receivable Optimization',
            "desc": 'Average collection delay has risen to 18 days. A 2% early-payout incentive could release $280K in operational capital.',
            "impact": 'High Yield',
            "effort": 'Level 2',
            "category": 'Liquidity',
            "icon": "Zap",
            "color": 'blue'
        },
        {
            "id": 2,
            "title": 'Institutional Debt Restructuring',
            "desc": 'Based on your current 84 health index, you qualify for "Prime" tier refinancing. Consolidation yields $12K/yr in savings.',
            "impact": 'Cost Efficiency',
            "effort": 'Level 1',
            "category": 'Solvency',
            "icon": "DollarSign",
            "color": 'purple'
        },
        {
            "id": 3,
            "title": 'Inventory Conversion Acceleration',
            "desc": '45% of Category-B assets have a turnover velocity > 90 days. Flash liquidation could convert $120K dead stock to cash.',
            "impact": 'Balanced',
            "effort": 'Level 3',
            "category": 'Production',
            "icon": "Target",
            "color": 'teal'
        }
    ]
    
    if latest:
        score = latest.results["score"]
        recs[1]["desc"] = f"Based on your current {score} health index, you qualify for 'Prime' tier refinancing. Consolidation yields $12K/yr in savings."
        
    await cache.set(cache_key, recs, expire=3600)
    return recs

@router.get("/reports")
async def get_reports_archive(business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """Management report archive with caching."""
    cache_key = f"reports:archive:{business_id}"
    cached_data = await cache.get(cache_key)
    if cached_data:
        return cached_data

    # This could be real files in a real app, for now we mock based on assessment history
    result = await db.execute(
        select(Assessment)
        .where(Assessment.business_id == business_id)
        .order_by(Assessment.created_at.desc())
    )
    assessments = result.scalars().all()
    
    reports = []
    for i, ass in enumerate(assessments):
        dt = ass.created_at.strftime("%b %Y")
        reports.append({
            "name": f"Monthly Institutional Audit - {dt}",
            "date": dt,
            "size": "2.4 MB",
            "type": "System Audit",
            "color": "blue",
            "id": ass.id
        })
        
    # Add some static ones if history is short
    if len(reports) < 2:
        reports.append({ "name": 'Quarterly Growth Strategy', "date": 'Q4 2025', "size": '5.1 MB', "type": 'AI Projection', "color": 'purple' })
        reports.append({ "name": 'Tax Compliance Preview', "date": 'FY 2025-26', "size": '1.2 MB', "type": 'Regulatory', "color": 'teal' })
        
    await cache.set(cache_key, reports, expire=3600)
    return reports

@router.get("/compliance")
async def get_compliance_status(business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """Fetch dynamic compliance and regulatory metrics."""
    # Use cache
    cache_key = f"compliance:status:{business_id}"
    cached_data = await cache.get(cache_key)
    if cached_data:
        return cached_data

    result = await db.execute(
        select(Assessment)
        .where(Assessment.business_id == business_id)
        .order_by(Assessment.created_at.desc())
        .limit(1)
    )
    latest = result.scalars().first()

    data = {
        "stats": [
            { "label": 'Pending Obligations', "value": '03 Units', "color": 'brand-amber' },
            { "label": 'Regulatory Health', "value": '99.8%', "color": 'brand-green' },
            { "label": 'Risk Exposure', "value": 'Minimal', "color": 'brand-blue' }
        ],
        "filings": [
            { "name": 'GSTR-3B (Monthly Regulatory)', "status": 'Filed', "date": 'Jan 20, 2026', "type": 'Indirect Tax', "color": 'brand-green', "icon": 'CheckCircle' },
            { "name": 'Income Tax Advance (Q4)', "status": 'Pending', "date": 'Mar 15, 2026', "type": 'Direct Tax', "color": 'brand-amber', "icon": 'Clock' },
            { "name": 'TDS Payment (Q3 Ledger)', "status": 'Due Today', "date": 'Feb 7, 2026', "type": 'Standard Tax', "color": 'brand-red', "icon": 'AlertTriangle' },
            { "name": 'Annual Audit Report (FY25)', "status": 'Scheduled', "date": 'Sep 30, 2026', "type": 'Institutional', "color": 'brand-blue', "icon": 'Lock' },
        ],
        "stabilityScore": 100,
        "potentialYield": "+2.4%"
    }

    if latest:
        # Adjust data based on real score
        score = latest.results["score"]
        data["stabilityScore"] = score
        data["stats"][1]["value"] = f"{score * 0.99 + 0.1:.1f}%"
        if score < 70:
            data["stats"][2]["value"] = "Moderate"
            data["stats"][2]["color"] = "brand-amber"
        
    await cache.set(cache_key, data, expire=3600)
    return data

@router.get("/settings")
async def get_system_settings(business_id: int = 1, db: AsyncSession = Depends(get_db)):
    """Fetch infrastructure and business profile settings."""
    # Settings are usually more stable, but we can still cache
    cache_key = f"settings:config:{business_id}"
    cached_data = await cache.get(cache_key)
    if cached_data:
        return cached_data

    # In a real app, this would come from a Business/Settings table
    # For now, we simulate with some defaults and latest assessment info
    
    data = {
        "business": {
            "name": "Doe Enterprises (USA) Inc.",
            "tax_id": "US-942-XXXX-11",
            "sector": "Retail - Technology (4121)",
            "compliance_grade": "A"
        },
        "infrastructure": {
            "tier": "Tier-4",
            "status": "Enterprise",
            "mfa_enabled": True,
            "session_persistence": False,
            "ip_armoring": False
        },
        "principal": {
            "name": "Alex Draper",
            "role": "Global Executive Officer",
            "initials": "AD"
        }
    }
    
    await cache.set(cache_key, data, expire=3600)
    return data

@router.post("/process-assessment")
async def process_assessment(
    data: Dict[str, Any], 
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    """Heavy path: offload to background for instant 'snappy' UI response."""
    job_id = await job_service.create_job(db, "assessment")
    
    # Start background processing
    background_tasks.add_task(
        job_service.process_assessment_job,
        AsyncSessionLocal, # Pass factory for background use
        job_id,
        data,
        data.get("industry", "General")
    )
    
    return {"job_id": job_id, "status": "pending", "message": "Assessment processing started."}

@router.get("/job-status/{job_id}")
async def get_job_status(job_id: str, db: AsyncSession = Depends(get_db)):
    """Lightweight polling endpoint for background jobs."""
    status = await job_service.get_job_status(db, job_id)
    if not status:
        return {"error": "Job not found"}, 404
    return status
