import asyncio
import asyncpg

async def verify():
    conn = await asyncpg.connect(user='postgres', password='root', host='localhost', database='sme_finance')
    rows = await conn.fetch("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'")
    print("Tables in 'sme_finance':")
    for r in rows:
        print(f"- {r['table_name']}")
    await conn.close()

if __name__ == "__main__":
    asyncio.run(verify())
