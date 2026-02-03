import asyncio
import logging
import sys
import os
from sqlalchemy.ext.asyncio import create_async_engine

# Add backend directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), '../../backend'))

try:
    from app.models.models import User, Business, JobStatus, Assessment
    from app.core.database import Base
except ImportError as e:
    print(f"Import error: {e}")
    sys.exit(1)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def init_db():
    # Use verified credentials
    db_url = "postgresql+asyncpg://postgres:root@localhost:5432/sme_finance"
    logger.info(f"Initializing database using: {db_url}")
    
    local_engine = create_async_engine(db_url)
    
    try:
        async with local_engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database schema created successfully.")
    except Exception as e:
        logger.error(f"Initialization failed: {e}")
    finally:
        await local_engine.dispose()

if __name__ == "__main__":
    asyncio.run(init_db())
