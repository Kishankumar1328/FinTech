import uuid
import asyncio
import logging
from typing import Dict, Any, Optional
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.models.models import JobStatus
from app.services.financial_engine import financial_engine
from app.services.ai_service import ai_service
from app.core.cache import cache

logger = logging.getLogger(__name__)

class JobService:
    @staticmethod
    async def create_job(db: AsyncSession, job_type: str) -> str:
        job_id = str(uuid.uuid4())
        job = JobStatus(id=job_id, type=job_type, status="pending")
        db.add(job)
        await db.commit()
        return job_id

    @staticmethod
    async def update_job(db: AsyncSession, job_id: str, status: str, result: Any = None, error: str = None):
        stmt = update(JobStatus).where(JobStatus.id == job_id).values(
            status=status,
            result=result,
            error=error,
            updated_at=datetime.utcnow()
        )
        await db.execute(stmt)
        await db.commit()
        
        # Optionally update cache for status
        if status in ["completed", "failed"]:
            await cache.set(f"job:{job_id}", {"status": status, "result": result, "error": error}, expire=600)

    @staticmethod
    async def get_job_status(db: AsyncSession, job_id: str) -> Optional[Dict[str, Any]]:
        # Fast path: Check cache
        cached_job = await cache.get(f"job:{job_id}")
        if cached_job:
            return cached_job

        # Slow path: Check DB
        result = await db.execute(select(JobStatus).where(JobStatus.id == job_id))
        job = result.scalar_one_or_none()
        if job:
            job_data = {
                "id": job.id,
                "type": job.type,
                "status": job.status,
                "result": job.result,
                "error": job.error,
                "updated_at": job.updated_at.isoformat() if job.updated_at else None
            }
            # Cache the status for 5 seconds to reduce DB load
            await cache.set(f"job:{job_id}", job_data, expire=5)
            return job_data
        return None

    async def process_assessment_job(self, db_factory, job_id: str, financial_data: Dict[str, Any], industry: str):
        """Heavy background task for assessment processing."""
        async with db_factory() as db:
            try:
                await self.update_job(db, job_id, "processing")
                
                # 1. Deterministic Financial Engine (Sync, but light)
                # We wrap in run_in_executor if it gets heavy, for now it's just math.
                assessment = financial_engine.generate_assessment(financial_data)
                
                # 2. AI Service (Async)
                insights = await ai_service.generate_insights(assessment, industry)
                
                # Combine results
                final_result = {**assessment, "ai_insights": insights}
                
                await self.update_job(db, job_id, "completed", result=final_result)
                
                # Invalidate dashboard cache for this user/business if applicable
                # await cache.delete(f"dashboard:{financial_data.get('user_id')}")
                
            except Exception as e:
                logger.error(f"Job {job_id} failed: {str(e)}")
                await self.update_job(db, job_id, "failed", error=str(e))

job_service = JobService()
