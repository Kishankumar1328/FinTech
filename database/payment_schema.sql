-- =====================================================
-- Payment Integration Database Schema
-- PostgreSQL/MySQL Compatible
-- Version: 1.0.0
-- Created: 2026-02-03
-- =====================================================

-- =====================================================
-- 1. PAYMENTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS payments (
    -- Primary identifier
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Payment gateway identifiers
    order_id VARCHAR(255) NOT NULL UNIQUE,
    payment_id VARCHAR(255) UNIQUE,
    
    -- User reference
    user_id INT,
    
    -- Payment details
    amount INT NOT NULL COMMENT 'Amount in smallest currency unit (paise/cents)',
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    status VARCHAR(50) NOT NULL DEFAULT 'created',
    provider VARCHAR(50) NOT NULL DEFAULT 'razorpay',
    
    -- Additional metadata
    receipt VARCHAR(255),
    notes JSON,
    
    -- Security fields
    signature VARCHAR(512),
    verified_at DATETIME,
    
    -- Gateway response storage
    gateway_response JSON,
    
    -- Audit timestamps
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_payment_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    
    -- Indexes for performance
    INDEX idx_order_id (order_id),
    INDEX idx_payment_id (payment_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_user_status (user_id, status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Payment transactions - PCI-DSS compliant (no card data stored)';


-- =====================================================
-- 2. WEBHOOK LOGS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS webhook_logs (
    -- Primary identifier
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Idempotency key
    event_id VARCHAR(255) NOT NULL UNIQUE,
    
    -- Event details
    event_type VARCHAR(100) NOT NULL,
    payment_id VARCHAR(255),
    
    -- Raw webhook data
    payload JSON NOT NULL,
    
    -- Security
    signature VARCHAR(512) NOT NULL,
    signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Processing status
    processed BOOLEAN NOT NULL DEFAULT FALSE,
    processed_at DATETIME,
    error_message VARCHAR(1000),
    
    -- Audit timestamp
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes for performance
    INDEX idx_event_id (event_id),
    INDEX idx_webhook_payment_id (payment_id),
    INDEX idx_processed (processed),
    INDEX idx_payment_processed (payment_id, processed),
    INDEX idx_event_type (event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Webhook event logs - ensures idempotent processing';


-- =====================================================
-- 3. SAMPLE QUERIES (for testing)
-- =====================================================

-- View all payments
-- SELECT id, order_id, payment_id, amount, status, created_at, verified_at FROM payments ORDER BY created_at DESC LIMIT 10;

-- View recent webhooks
-- SELECT id, event_id, event_type, signature_verified, processed, created_at FROM webhook_logs ORDER BY created_at DESC LIMIT 10;

-- Count payments by status
-- SELECT status, COUNT(*) as count, SUM(amount) as total_amount FROM payments GROUP BY status;

-- Find unprocessed webhooks
-- SELECT * FROM webhook_logs WHERE processed = FALSE ORDER BY created_at;

-- View payment details with verification info
-- SELECT 
--     p.order_id,
--     p.payment_id,
--     p.amount / 100 as amount_inr,
--     p.status,
--     p.created_at,
--     p.verified_at,
--     TIMESTAMPDIFF(SECOND, p.created_at, p.verified_at) as verification_time_seconds
-- FROM payments p
-- WHERE p.verified_at IS NOT NULL
-- ORDER BY p.created_at DESC;


-- =====================================================
-- 4. POSTGRESQL VERSION (if using PostgreSQL)
-- =====================================================

/*
-- For PostgreSQL, use this instead:

CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(255) NOT NULL UNIQUE,
    payment_id VARCHAR(255) UNIQUE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    amount INTEGER NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    status VARCHAR(50) NOT NULL DEFAULT 'created',
    provider VARCHAR(50) NOT NULL DEFAULT 'razorpay',
    receipt VARCHAR(255),
    notes JSONB,
    signature VARCHAR(512),
    verified_at TIMESTAMP WITH TIME ZONE,
    gateway_response JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_order_id ON payments(order_id);
CREATE INDEX idx_payment_id ON payments(payment_id);
CREATE INDEX idx_user_id ON payments(user_id);
CREATE INDEX idx_status ON payments(status);
CREATE INDEX idx_user_status ON payments(user_id, status);
CREATE INDEX idx_created_at ON payments(created_at);

CREATE TABLE IF NOT EXISTS webhook_logs (
    id SERIAL PRIMARY KEY,
    event_id VARCHAR(255) NOT NULL UNIQUE,
    event_type VARCHAR(100) NOT NULL,
    payment_id VARCHAR(255),
    payload JSONB NOT NULL,
    signature VARCHAR(512) NOT NULL,
    signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
    processed BOOLEAN NOT NULL DEFAULT FALSE,
    processed_at TIMESTAMP WITH TIME ZONE,
    error_message VARCHAR(1000),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_event_id ON webhook_logs(event_id);
CREATE INDEX idx_webhook_payment_id ON webhook_logs(payment_id);
CREATE INDEX idx_processed ON webhook_logs(processed);
CREATE INDEX idx_payment_processed ON webhook_logs(payment_id, processed);
CREATE INDEX idx_event_type ON webhook_logs(event_type);
*/


-- =====================================================
-- 5. VERIFICATION QUERIES
-- =====================================================

-- Verify tables were created
SHOW TABLES LIKE '%payment%';

-- Check payments table structure
DESCRIBE payments;

-- Check webhook_logs table structure
DESCRIBE webhook_logs;

-- Verify indexes
SHOW INDEX FROM payments;
SHOW INDEX FROM webhook_logs;


-- =====================================================
-- 6. CLEANUP (USE WITH CAUTION!)
-- =====================================================

-- Drop tables (WARNING: This will delete all data!)
-- DROP TABLE IF EXISTS webhook_logs;
-- DROP TABLE IF EXISTS payments;


-- =====================================================
-- END OF SCRIPT
-- =====================================================
