import asyncio
import asyncpg
import logging
import sys
import os

# Add backend directory to path so it can find 'app'
sys.path.append(os.path.join(os.path.dirname(__file__), '../../backend'))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def create_database_from_scratch():
    # Credentials verified in previous step
    user, password, host, port, db_name = "postgres", "root", "localhost", "5432", "sme_finance"
    
    # We will connect to the default 'postgres' database to perform the wipe and recreation
    conn_params = {
        "user": user,
        "password": password,
        "host": host,
        "port": int(port),
        "database": "postgres"
    }
    
    try:
        logger.info(f"Connecting to default database to wipe and recreate '{db_name}'...")
        conn = await asyncpg.connect(**conn_params)
        
        # 1. Terminate other connections to the database so we can drop it
        logger.info(f"Terminating existing connections to {db_name}...")
        await conn.execute(f"""
            SELECT pg_terminate_backend(pg_stat_activity.pid)
            FROM pg_stat_activity
            WHERE pg_stat_activity.datname = '{db_name}'
              AND pid <> pg_backend_pid();
        """)
        
        # 2. Drop the database if it exists
        logger.info(f"Dropping database {db_name}...")
        await conn.execute(f'DROP DATABASE IF EXISTS "{db_name}"')
        
        # 3. Create the database
        logger.info(f"Creating fresh database {db_name}...")
        await conn.execute(f'CREATE DATABASE "{db_name}"')
        
        logger.info("Database recreation successful.")
        await conn.close()
        
    except Exception as e:
        logger.error(f"Failed to create database from scratch: {e}")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(create_database_from_scratch())
