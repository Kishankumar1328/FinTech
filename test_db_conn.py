import asyncio
import asyncpg
import sys
import os

async def test_conn():
    # Try to read from .env manually to be sure
    db_url = "postgresql+asyncpg://postgres:postgres@localhost:5432/sme_finance"
    
    # Simple check for .env file
    env_path = os.path.join(os.path.dirname(__file__), 'backend/.env')
    if os.path.exists(env_path):
        with open(env_path, 'r') as f:
            for line in f:
                if line.startswith('DATABASE_URL='):
                    db_url = line.split('=', 1)[1].strip()
    
    # Replace asyncpg driver if present in string
    url = db_url.replace('+asyncpg', '')
    
    print(f"Attempting to connect to: {url}")
    try:
        conn = await asyncpg.connect(url)
        print("SUCCESS: Connected to PostgreSQL!")
        await conn.close()
    except Exception as e:
        print(f"FAILURE: {e}")

if __name__ == "__main__":
    asyncio.run(test_conn())
