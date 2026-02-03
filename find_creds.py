import asyncio
import asyncpg
import sys

async def check_creds():
    # We will try the most common local combinations
    creds = [
        ("root", "root"),
        ("postgres", "root"),
        ("postgres", "postgres"),
        ("root", "postgres")
    ]
    
    for user, password in creds:
        print(f"Testing {user}:{password}...")
        try:
            conn = await asyncpg.connect(
                user=user,
                password=password,
                host='localhost',
                database='postgres'
            )
            print(f"!!! SUCCESS !!! -> Found working credentials: {user}:{password}")
            await conn.close()
            return
        except Exception as e:
            print(f"  Failed: {e}")

if __name__ == "__main__":
    asyncio.run(check_creds())
