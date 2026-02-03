"""
Payment Models for PostgreSQL Database
Secure, auditable, and production-ready payment tracking
"""

from sqlalchemy import Column, Integer, String, DateTime, JSON, ForeignKey, Boolean, Index
from sqlalchemy.sql import func
from app.core.database import Base


class Payment(Base):
    """
    Payment transaction model - stores all payment lifecycle data
    
    Security:
    - No card details stored (PCI-DSS compliant)
    - Signature verification required before marking as verified
    - Complete audit trail with timestamps
    """
    __tablename__ = "payments"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    
    # Payment gateway identifiers
    order_id = Column(String(255), unique=True, nullable=False, index=True)  # Gateway order ID
    payment_id = Column(String(255), unique=True, nullable=True, index=True)  # Gateway payment ID (after success)
    
    # User association
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    
    # Amount details (stored in smallest currency unit - paise for INR, cents for USD)
    amount = Column(Integer, nullable=False)  # 50000 paise = ₹500
    currency = Column(String(3), default="INR", nullable=False)
    
    # Payment status tracking
    # Possible values: 'created', 'attempted', 'failed', 'verified', 'refunded'
    status = Column(String(50), default="created", nullable=False, index=True)
    
    # Provider information
    provider = Column(String(50), default="razorpay", nullable=False)
    
    # Receipt and notes
    receipt = Column(String(255), nullable=True)
    notes = Column(JSON, nullable=True)  # Additional metadata from business
    
    # Security: Signature verification
    signature = Column(String(512), nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    
    # Gateway raw response (for debugging and audit)
    gateway_response = Column(JSON, nullable=True)
    
    # Audit fields
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Composite indexes for common queries
    __table_args__ = (
        Index('idx_user_status', 'user_id', 'status'),
        Index('idx_created_at', 'created_at'),
    )


class WebhookLog(Base):
    """
    Webhook event log - ensures idempotent webhook processing
    
    Security:
    - Signature verification for all webhooks
    - Duplicate detection via event_id
    - Complete payload audit trail
    """
    __tablename__ = "webhook_logs"
    
    # Primary key
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    
    # Idempotency key (from payment gateway)
    event_id = Column(String(255), unique=True, nullable=False, index=True)
    
    # Event details
    event_type = Column(String(100), nullable=False)  # e.g., 'payment.captured', 'payment.failed'
    payment_id = Column(String(255), nullable=True, index=True)
    
    # Raw webhook payload
    payload = Column(JSON, nullable=False)
    
    # Security
    signature = Column(String(512), nullable=False)
    signature_verified = Column(Boolean, default=False, nullable=False)
    
    # Processing status
    processed = Column(Boolean, default=False, nullable=False, index=True)
    processed_at = Column(DateTime(timezone=True), nullable=True)
    error_message = Column(String(1000), nullable=True)
    
    # Audit
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Composite indexes
    __table_args__ = (
        Index('idx_payment_processed', 'payment_id', 'processed'),
        Index('idx_event_type', 'event_type'),
    )
