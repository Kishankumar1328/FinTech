"""
Production-Grade Assessment API Endpoint
"""
from fastapi import APIRouter, HTTPException, UploadFile, File, Depends
from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, List
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.models import Assessment
from app.core.cache import cache
import json
import pandas as pd
import io
from fastapi.responses import StreamingResponse
from datetime import datetime
from app.services.financial_engine import financial_engine, ValidationError
from app.services.ai_service import ai_service
from app.services.report_service import ReportService
from app.services.mock_integrations import BankingService, GSTService
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


class FinancialInput(BaseModel):
    """
    Financial input data with validation constraints.
    """
    revenue: float = Field(..., ge=0, description="Total revenue in dollars")
    net_profit: float = Field(..., description="Net profit in dollars (can be negative)")
    current_assets: float = Field(..., ge=0, description="Current assets in dollars")
    current_liabilities: float = Field(..., ge=0, description="Current liabilities in dollars")
    total_debt: float = Field(..., ge=0, description="Total debt in dollars")
    total_equity: float = Field(..., gt=0, description="Total equity in dollars (must be positive)")
    industry: str = Field(default="General", description="Industry category")
    language: str = Field(default="English", description="Output language (English or Hindi)")
    
    @validator('revenue')
    def revenue_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError('Revenue must be greater than zero')
        return v
    
    @validator('total_equity')
    def equity_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError('Total equity must be positive. If you have negative equity, please contact support.')
        return v
    
    class Config:
        schema_extra = {
            "example": {
                "revenue": 500000,
                "net_profit": 75000,
                "current_assets": 200000,
                "current_liabilities": 100000,
                "total_debt": 150000,
                "total_equity": 250000,
                "industry": "Retail"
            }
        }


class ScoreBreakdown(BaseModel):
    """Detailed score breakdown for transparency"""
    weight: int
    score: int
    reason: str


class AssessmentResponse(BaseModel):
    """
    Complete assessment response with full transparency.
    """
    score: int = Field(..., description="Overall financial health score (0-100)")
    risk_level: str = Field(..., description="Risk classification")
    risk_explanation: str = Field(..., description="What the risk level means")
    metrics: Dict = Field(..., description="All calculated financial metrics")
    score_breakdown: Dict[str, ScoreBreakdown] = Field(..., description="How the score was calculated")
    industry_benchmark: Dict = Field(..., description="Industry average metrics")
    working_capital_optimization: Optional[Dict] = Field(None, description="Working capital insights")
    financial_forecasting: Optional[Dict] = Field(None, description="Financial projections")
    tax_compliance_check: Optional[Dict] = Field(None, description="Tax compliance status")
    banking_integration: Optional[Dict] = Field(None, description="Mock banking data")
    gst_integration: Optional[Dict] = Field(None, description="Mock GST data")
    ai_insights: Dict = Field(..., description="AI-generated recommendations")
    assumptions: List[str] = Field(..., description="Assumptions made in calculations")
    timestamp: str = Field(..., description="When this assessment was generated")
    
    class Config:
        schema_extra = {
            "example": {
                "score": 72,
                "risk_level": "Medium-Low",
                "risk_explanation": "Your business is financially stable with some areas for improvement.",
                "metrics": {
                    "revenue": 500000,
                    "net_profit": 75000,
                    "net_profit_margin": 0.15,
                    "current_ratio": 2.0
                },
                "score_breakdown": {
                    "net_profit_margin": {
                        "weight": 30,
                        "score": 21,
                        "reason": "Good profitability (10-20%)"
                    }
                },
                "industry_benchmark": {
                    "npm": 0.05,
                    "cr": 1.5,
                    "de": 1.2
                },
                "ai_insights": {
                    "risk_explanation": "Your business shows healthy profit margins...",
                    "actions": ["Action 1", "Action 2", "Action 3"],
                    "recommendation": "Business line of credit"
                },
                "assumptions": ["Operating cash flow estimated at 10%"],
                "timestamp": "2026-02-02T14:30:00Z"
            }
        }


class ErrorResponse(BaseModel):
    """Standardized error response"""
    error: str
    details: Optional[List[str]] = None
    suggestion: Optional[str] = None


@router.post("/", 
             response_model=AssessmentResponse,
             responses={
                 400: {"model": ErrorResponse, "description": "Invalid input data"},
                 500: {"model": ErrorResponse, "description": "Server error"}
             })
async def create_assessment(data: FinancialInput, db: AsyncSession = Depends(get_db)):
    """
    Generate a comprehensive financial health assessment.
    """
    try:
        # 1. Convert to dict and run business logic validation
        financial_data = data.dict()
        
        # 2. Generate deterministic assessment
        logger.info(f"Generating assessment for {data.industry} business")
        assessment = financial_engine.generate_assessment(financial_data)
        
        # 3. Generate AI insights
        logger.info(f"Requesting AI insights in {data.language}")
        insights = await ai_service.generate_insights(assessment, data.industry, data.language)
        
        # 4. Integrate Mock Data
        banking_data = await BankingService.get_real_time_balance()
        gst_data = await GSTService.get_gst_filing_status()
        
        # 5. Save to Database
        new_assessment = Assessment(
            business_id=1,
            data=financial_data,
            results=assessment,
            ai_insights=insights,
            score=assessment["score"]
        )
        db.add(new_assessment)
        await db.commit()
        await db.refresh(new_assessment)
        
        # 6. Invalidate Cache
        cache_keys = [
            f"dashboard:summary:1", 
            f"health:score:1",
            f"expenses:analysis:1",
            f"benchmark:data:1",
            f"recommendations:list:1",
            f"reports:archive:1"
        ]
        for key in cache_keys:
            await cache.delete(key)
        
        # 7. Return complete assessment
        return {
            "score": assessment["score"],
            "risk_level": assessment["risk_level"],
            "risk_explanation": assessment["risk_explanation"],
            "metrics": assessment["metrics"],
            "score_breakdown": assessment["score_breakdown"],
            "industry_benchmark": assessment["industry_benchmark"],
            "working_capital_optimization": assessment["working_capital_optimization"],
            "financial_forecasting": assessment["financial_forecasting"],
            "tax_compliance_check": assessment["tax_compliance_check"],
            "banking_integration": banking_data,
            "gst_integration": gst_data,
            "ai_insights": insights,
            "assumptions": assessment["assumptions"],
            "timestamp": assessment["timestamp"]
        }
    
    except ValidationError as e:
        logger.warning(f"Validation error: {str(e)}")
        raise HTTPException(
            status_code=400,
            detail={
                "error": "Invalid financial data",
                "details": str(e).split(": ", 1)[1].split("; ") if ": " in str(e) else [str(e)],
                "suggestion": "Please verify your numbers and ensure they represent real business data."
            }
        )
    except Exception as e:
        logger.error(f"Unexpected error in assessment: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail={
                "error": "Internal server error",
                "details": ["An unexpected error occurred while processing your assessment."],
                "suggestion": "Please try again."
            }
        )


@router.post("/upload", 
             response_model=AssessmentResponse,
             responses={
                 400: {"model": ErrorResponse, "description": "Invalid file format or data"},
                 500: {"model": ErrorResponse, "description": "Server error"}
             })
async def upload_assessment_file(
    file: UploadFile = File(...), 
    industry: str = "General", 
    language: str = "English",
    db: AsyncSession = Depends(get_db)
):
    """
    Generate assessment from an uploaded CSV or XLSX file.
    """
    try:
        contents = await file.read()
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents), sep=None, engine='python')
        elif file.filename.endswith(('.xlsx', '.xls')):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload CSV or XLSX.")

        if df.empty:
            raise HTTPException(status_code=400, detail="The uploaded file is empty.")

        # Robust fuzzy column mapping
        raw_cols = {c.lower().strip().replace(' ', '_'): c for c in df.columns}
        mapping = {
            "revenue": ["revenue", "total_revenue", "sales", "turnover", "total_sales"],
            "net_profit": ["net_profit", "profit", "earnings", "net_income", "pat"],
            "current_assets": ["current_assets", "assets_current", "total_current_assets"],
            "current_liabilities": ["current_liabilities", "liabilities_current", "total_current_liabilities"],
            "total_debt": ["total_debt", "debt", "total_liabilities", "borrowings"],
            "total_equity": ["total_equity", "equity", "net_worth", "shareholders_equity"]
        }
        
        final_mapping = {}
        for target, variations in mapping.items():
            found = False
            for v in variations:
                if v in raw_cols:
                    final_mapping[target] = raw_cols[v]
                    found = True
                    break
            if not found:
                for raw_slug, original_name in raw_cols.items():
                    if target in raw_slug:
                        final_mapping[target] = original_name
                        found = True
                        break
        
        required_fields = list(mapping.keys())
        missing = [f for f in required_fields if f not in final_mapping]
        if missing:
            raise HTTPException(
                status_code=400, 
                detail={
                    "error": "Missing columns in file",
                    "details": missing,
                    "suggestion": "Ensure your file headers match common financial terms."
                }
            )

        data_row = df.iloc[0]
        
        def clean_numeric(val):
            if pd.isna(val): return 0.0
            if isinstance(val, (int, float)): return float(val)
            clean_val = str(val).replace('$', '').replace(',', '').strip()
            if not clean_val or clean_val == '-': return 0.0
            try: return float(clean_val)
            except ValueError: return 0.0

        financial_data = {target: clean_numeric(data_row[final_mapping[target]]) for target in required_fields}
        financial_data["industry"] = industry

        # Generate assessment
        assessment = financial_engine.generate_assessment(financial_data)
        
        # Request AI insights
        insights = await ai_service.generate_insights(assessment, industry, language)
        
        # Save to Database
        new_assessment = Assessment(
            business_id=1,
            data=financial_data,
            results=assessment,
            ai_insights=insights,
            score=assessment["score"]
        )
        db.add(new_assessment)
        await db.commit()
        await db.refresh(new_assessment)
        
        # Invalidate Cache
        cache_keys = [
            f"dashboard:summary:1", 
            f"health:score:1",
            f"expenses:analysis:1",
            f"benchmark:data:1",
            f"recommendations:list:1",
            f"reports:archive:1"
        ]
        for key in cache_keys:
            await cache.delete(key)
        
        return {
            "score": assessment["score"],
            "risk_level": assessment["risk_level"],
            "risk_explanation": assessment["risk_explanation"],
            "metrics": assessment["metrics"],
            "score_breakdown": assessment["score_breakdown"],
            "industry_benchmark": assessment["industry_benchmark"],
            "working_capital_optimization": assessment["working_capital_optimization"],
            "financial_forecasting": assessment["financial_forecasting"],
            "tax_compliance_check": assessment["tax_compliance_check"],
            "ai_insights": insights,
            "assumptions": assessment["assumptions"],
            "timestamp": assessment["timestamp"]
        }

    except Exception as e:
        logger.error(f"Error processing file upload: {str(e)}", exc_info=True)
        if isinstance(e, HTTPException): raise e
        raise HTTPException(
            status_code=400,
            detail={"error": "File processing error", "details": [str(e)]}
        )


@router.post("/report")
async def download_report(data: AssessmentResponse):
    """
    Generate and stream a PDF report based on assessment results.
    """
    try:
        data_dict = data.dict()
        pdf_buffer = ReportService.generate_financial_pdf(data_dict, data_dict.get('industry_benchmark', {}).get('name', 'General'))
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=SME_Financial_Report_{datetime.now().strftime('%Y%m%d')}.pdf"}
        )
    except Exception as e:
        logger.error(f"Error generating PDF: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to generate report")


@router.get("/health")
async def health_check():
    """
    Health check endpoint for monitoring.
    """
    return {
        "status": "healthy",
        "service": "financial-assessment-api",
        "version": "1.0.0"
    }
