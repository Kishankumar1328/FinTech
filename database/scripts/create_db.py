import asyncio
import asyncpg
import logging
import sys
import os

# Add backend directory to path so it can find 'app'
sys.path.append(os.path.join(os.path.dirname(__file__), '../../backend'))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def create_database():
    # User specified postgres/root in diagnostic check
    user, password, host, port, db_name = "postgres", "root", "localhost", "5432", "sme_finance"

    potential_default_dbs = ["postgres", "template1"]
    
    for default_db in potential_default_dbs:
        conn_params = {
            "user": user,
            "password": password,
            "host": host,
            "port": int(port),
            "database": default_db
        }
        
        try:
            logger.info(f"Connecting to default '{default_db}' database on {host} as '{user}'...")
            conn = await asyncpg.connect(**conn_params)
            
            # Check if target database exists
            exists = await conn.fetchval(f"SELECT 1 FROM pg_database WHERE datname='{db_name}'")
            
            if not exists:
                logger.info(f"Database {db_name} does not exist. Creating...")
                await conn.execute(f'CREATE DATABASE "{db_name}"')
                logger.info(f"Database {db_name} created successfully.")
            else:
                logger.info(f"Database {db_name} already exists.")
                
            await conn.close()
            return # Success
        except Exception as e:
            logger.warning(f"Failed to connect to '{default_db}': {e}")

    logger.error("Could not connect to any default database to create the target database.")

if __name__ == "__main__":
    asyncio.run(create_database())
