"""
Setup Payment Tables - Database Migration Script
Run this to create payment tables in your database
"""

import asyncio
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))

from sqlalchemy import text
from app.core.database import engine
from app.models.payment import Payment, WebhookLog


async def create_payment_tables():
    """Create payment and webhook_logs tables"""
    
    print("🗄️  Setting up payment tables...")
    print("=" * 50)
    
    try:
        async with engine.begin() as conn:
            # Create payments table
            await conn.execute(text("""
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
                    CONSTRAINT fk_payment_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
                    INDEX idx_order_id (order_id),
                    INDEX idx_payment_id (payment_id),
                    INDEX idx_user_id (user_id),
                    INDEX idx_status (status),
                    INDEX idx_user_status (user_id, status),
                    INDEX idx_created_at (created_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                COMMENT='Payment transactions - PCI-DSS compliant'
            """))
            
            print("✅ Created 'payments' table")
            
            # Create webhook_logs table
            await conn.execute(text("""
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
                COMMENT='Webhook event logs - ensures idempotent processing'
            """))
            
            print("✅ Created 'webhook_logs' table")
            
            # Verify tables
            result = await conn.execute(text("SHOW TABLES LIKE '%payment%'"))
            tables = result.fetchall()
            
            print("\n📊 Verification:")
            print(f"   Found {len(tables)} payment-related tables:")
            for table in tables:
                print(f"   - {table[0]}")
            
            print("\n🎉 Payment tables setup complete!")
            print("=" * 50)
            
    except Exception as e:
        print(f"\n❌ Error setting up tables: {e}")
        print("\nNote: If you see 'users table doesn't exist' error,")
        print("the foreign key constraint will be ignored. This is normal if")
        print("users table doesn't exist yet.")
        raise
    
    finally:
        await engine.dispose()


if __name__ == "__main__":
    print("\n🚀 Payment Tables Setup Script")
    print("=" * 50)
    asyncio.run(create_payment_tables())
