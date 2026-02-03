-- =====================================================
-- Payment Integration Database Setup
-- Quick Setup Script for MySQL
-- =====================================================

-- SELECT DATABASE (IMPORTANT!)
USE sme_finance;

-- =====================================================
-- CREATE PAYMENTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(255) NOT NULL UNIQUE,
    payment_id VARCHAR(255) UNIQUE,
    user_id INT,
    amount INT NOT NULL COMMENT 'Amount in smallest currency unit (paise/cents)',
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    status VARCHAR(50) NOT NULL DEFAULT 'created',
    provider VARCHAR(50) NOT NULL DEFAULT 'razorpay',
    receipt VARCHAR(255),
    notes JSON,
    signature VARCHAR(512),
    verified_at DATETIME,
    gateway_response JSON,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_id (order_id),
    INDEX idx_payment_id (payment_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_user_status (user_id, status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Payment transactions - PCI-DSS compliant';

-- =====================================================
-- CREATE WEBHOOK_LOGS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS webhook_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id VARCHAR(255) NOT NULL UNIQUE,
    event_type VARCHAR(100) NOT NULL,
    payment_id VARCHAR(255),
    payload JSON NOT NULL,
    signature VARCHAR(512) NOT NULL,
    signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
    processed BOOLEAN NOT NULL DEFAULT FALSE,
    processed_at DATETIME,
    error_message VARCHAR(1000),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_event_id (event_id),
    INDEX idx_webhook_payment_id (payment_id),
    INDEX idx_processed (processed),
    INDEX idx_payment_processed (payment_id, processed),
    INDEX idx_event_type (event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Webhook event logs - ensures idempotent processing';

-- =====================================================
-- VERIFY TABLES CREATED
-- =====================================================

SHOW TABLES LIKE '%payment%';

SELECT 'Payment tables created successfully!' AS Status;
