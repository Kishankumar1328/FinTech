# FinSentinel Database Management

This directory contains all infrastructure and scripts related to the FinSentinel institutional database state.

## Directory Structure

- `/data`: Local persistent storage for PostgreSQL (Host-mounted via Docker).
- `/sql`: Deterministic PostgreSQL schemas and migration blueprints.
- `/scripts`: Python utilities for database creation and schema initialization.

## Quick Start (Local Development)

### 1. Requirements
Ensure you have the backend virtual environment active:
```powershell
# From project root
cd backend
.\venv\Scripts\Activate.ps1
```

### 2. Create Database
Verify the database instance exists:
```powershell
python .\database\scripts\create_db.py
```

### 3. Initialize Schema
Apply the latest SQLAlchemy models to the live instance:
```powershell
python .\database\scripts\init_db.py
```

## Security Note
This directory contains sensitive persistence structures. The `/data` folder is excluded from version control to prevent local data leakage.
