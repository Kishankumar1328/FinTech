-- FinSentinel Institutional Database Schema (PostgreSQL)
-- Optimized for High-Throughput SME Financial Health Analysis

-- 1. Users & Authentication
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password TEXT NOT NULL,
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Businesses
CREATE TABLE IF NOT EXISTS businesses (
    id SERIAL PRIMARY KEY,
    owner_id INTEGER REFERENCES users (id),
    name VARCHAR(255) NOT NULL,
    industry VARCHAR(100) DEFAULT 'General',
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Ingestion & Job Tracking
CREATE TABLE IF NOT EXISTS job_status (
    id VARCHAR(50) PRIMARY KEY,
    type VARCHAR(50),
    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed
    result JSONB,
    error TEXT,
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP
    WITH
        TIME ZONE
);

-- 4. Financial Assessments
CREATE TABLE IF NOT EXISTS assessments (
    id SERIAL PRIMARY KEY,
    business_id INTEGER REFERENCES businesses (id),
    data JSONB,
    results JSONB,
    ai_insights JSONB,
    score INTEGER,
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

CREATE INDEX IF NOT EXISTS idx_job_status_id ON job_status (id);

CREATE INDEX IF NOT EXISTS idx_assessments_business ON assessments (business_id);