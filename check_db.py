import asyncio
import asyncpg

async def check_db():
    try:
        conn = await asyncpg.connect('postgresql://postgres:root@localhost:5432/sme_finance')
        
        b_count = await conn.fetchval('SELECT COUNT(*) FROM businesses')
        a_count = await conn.fetchval('SELECT COUNT(*) FROM assessments')
        
        print(f"Businesses: {b_count}")
        print(f"Assessments: {a_count}")
        
        if b_count == 0:
            print("No businesses found. Seeding...")
            await conn.execute("INSERT INTO businesses (id, name, industry) VALUES (1, 'Sample Business', 'Technology')")
            print("Sample business inserted.")
            
        await conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(check_db())
