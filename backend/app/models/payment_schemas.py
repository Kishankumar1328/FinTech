"""
Payment Pydantic Schemas
Strict validation for payment API requests and responses
"""

from pydantic import BaseModel, Field, field_validator
from typing import Optional, Dict, Any
from datetime import datetime


# Request Schemas

class PaymentOrderCreate(BaseModel):
    """Schema for creating a new payment order"""
    amount: int = Field(..., gt=0, description="Amount in smallest currency unit (paise/cents)")
    currency: str = Field(default="INR", pattern="^[A-Z]{3}$", description="ISO 4217 currency code")
    receipt: Optional[str] = Field(None, max_length=255, description="Receipt identifier")
    notes: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Additional metadata")
    
    @field_validator('amount')
    @classmethod
    def validate_amount(cls, v):
        if v < 100:  # Minimum ₹1 or $0.01
            raise ValueError("Amount must be at least 100 (₹1 or $0.01)")
        if v > 1000000000:  # Maximum ₹10,00,000 or $100,000
            raise ValueError("Amount exceeds maximum limit")
        return v
    
    @field_validator('notes')
    @classmethod
    def validate_notes(cls, v):
        if v and len(str(v)) > 1000:
            raise ValueError("Notes field too large")
        return v


class PaymentVerify(BaseModel):
    """Schema for verifying payment signature"""
    order_id: str = Field(..., min_length=1, max_length=255, description="Payment gateway order ID")
    payment_id: str = Field(..., min_length=1, max_length=255, description="Payment gateway payment ID")
    signature: str = Field(..., min_length=1, max_length=512, description="HMAC signature from gateway")


class WebhookPayload(BaseModel):
    """Schema for incoming webhook data"""
    event: str = Field(..., description="Event type")
    entity: str = Field(default="event", description="Entity type")
    payload: Dict[str, Any] = Field(..., description="Event payload")


# Response Schemas

class PaymentOrderResponse(BaseModel):
    """Response after creating payment order"""
    order_id: str = Field(..., description="Payment gateway order ID")
    amount: int = Field(..., description="Amount in smallest currency unit")
    currency: str = Field(..., description="Currency code")
    key_id: str = Field(..., description="Public API key for frontend checkout")
    created_at: datetime = Field(..., description="Order creation timestamp")
    receipt: Optional[str] = Field(None, description="Receipt identifier")
    
    model_config = {
        "from_attributes": True,
        "json_schema_extra": {
            "example": {
                "order_id": "order_MN1O2P3Q4R5S",
                "amount": 50000,
                "currency": "INR",
                "key_id": "rzp_test_1a2b3c4d5e",
                "created_at": "2026-02-03T11:51:51Z",
                "receipt": "order_receipt_123"
            }
        }
    }


class PaymentVerifyResponse(BaseModel):
    """Response after payment verification"""
    status: str = Field(..., description="Verification status")
    payment_id: str = Field(..., description="Payment gateway payment ID")
    order_id: str = Field(..., description="Payment gateway order ID")
    amount: int = Field(..., description="Amount in smallest currency unit")
    currency: str = Field(..., description="Currency code")
    verified_at: datetime = Field(..., description="Verification timestamp")
    
    model_config = {
        "from_attributes": True,
        "json_schema_extra": {
            "example": {
                "status": "verified",
                "payment_id": "pay_XY1Z2A3B4C5D",
                "order_id": "order_MN1O2P3Q4R5S",
                "amount": 50000,
                "currency": "INR",
                "verified_at": "2026-02-03T11:52:15Z"
            }
        }
    }


class PaymentDetailsResponse(BaseModel):
    """Response for payment details retrieval"""
    id: int = Field(..., description="Internal payment ID")
    order_id: str = Field(..., description="Payment gateway order ID")
    payment_id: Optional[str] = Field(None, description="Payment gateway payment ID")
    user_id: Optional[int] = Field(None, description="User ID")
    amount: int = Field(..., description="Amount in smallest currency unit")
    currency: str = Field(..., description="Currency code")
    status: str = Field(..., description="Payment status")
    provider: str = Field(..., description="Payment gateway provider")
    receipt: Optional[str] = Field(None, description="Receipt identifier")
    notes: Optional[Dict[str, Any]] = Field(None, description="Additional metadata")
    created_at: datetime = Field(..., description="Creation timestamp")
    verified_at: Optional[datetime] = Field(None, description="Verification timestamp")
    
    model_config = {
        "from_attributes": True
    }


class PaymentErrorResponse(BaseModel):
    """Standardized error response"""
    error: Dict[str, Any] = Field(..., description="Error details")
    
    model_config = {
        "json_schema_extra": {
            "example": {
                "error": {
                    "code": "PAYMENT_VERIFICATION_FAILED",
                    "message": "Payment signature verification failed",
                    "timestamp": "2026-02-03T11:52:15Z"
                }
            }
        }
    }


class WebhookResponse(BaseModel):
    """Response for webhook endpoints"""
    status: str = Field(default="received", description="Webhook processing status")
    event_id: Optional[str] = Field(None, description="Event ID for tracking")
    
    model_config = {
        "json_schema_extra": {
            "example": {
                "status": "received",
                "event_id": "evt_1234567890"
            }
        }
    }
