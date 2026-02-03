import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text
import sys
import os

# Add backend to path to import settings
sys.path.append(os.path.join(os.getcwd(), 'backend'))
from app.core.config import settings

async def verify_mysql_connection():
    print(f"Testing connection to: {settings.DATABASE_URL}")
    try:
        engine = create_async_engine(settings.DATABASE_URL)
        async with engine.connect() as conn:
            # 1. Test basic connectivity
            result = await conn.execute(text("SELECT 1"))
            print("✅ Database connectivity: SUCCESS")
            
            # 2. Check for tables
            result = await conn.execute(text("SHOW TABLES"))
            tables = [row[0] for row in result.fetchall()]
            print(f"✅ Found tables: {', '.join(tables) if tables else 'NONE'}")
            
            # 3. Check for data
            if 'assessments' in tables:
                result = await conn.execute(text("SELECT COUNT(*) FROM assessments"))
                count = result.scalar()
                print(f"✅ Assessment count: {count}")
                if count > 0:
                    print("🚀 Everything is verified and ready for the Dashboard!")
                else:
                    print("⚠️  Warning: Database is connected but assessments table is empty. Dashboard will show mock data.")
            else:
                print("❌ Error: 'assessments' table not found. Please run the SQL query provided.")
                
        await engine.dispose()
    except Exception as e:
        print(f"❌ Connection failed: {str(e)}")

if __name__ == "__main__":
    asyncio.run(verify_mysql_connection())
