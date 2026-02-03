"""
Payment API Endpoints
Production-ready REST API for payment processing
"""

from fastapi import APIRouter, Depends, HTTPException, Header, Request, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
import json

from app.core.database import get_db
from app.core.security import get_current_user
from app.services.payment_service import payment_service
from app.models.payment_schemas import (
    PaymentOrderCreate,
    PaymentOrderResponse,
    PaymentVerify,
    PaymentVerifyResponse,
    PaymentDetailsResponse,
    WebhookResponse,
    PaymentErrorResponse
)

router = APIRouter(prefix="/payments", tags=["Payments"])


@router.post(
    "/create-order",
    response_model=PaymentOrderResponse,
    status_code=201,
    summary="Create Payment Order",
    description="Create a new payment order with the gateway. Returns order_id and public key for frontend checkout.",
    responses={
        201: {"description": "Order created successfully"},
        400: {"model": PaymentErrorResponse, "description": "Invalid request or gateway error"},
        500: {"model": PaymentErrorResponse, "description": "Internal server error"}
    }
)
async def create_payment_order(
    order_data: PaymentOrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[dict] = Depends(get_current_user)
):
    """
    Create a payment order
    
    **Performance SLA**: < 100ms
    
    **Security**:
    - Requires authentication
    - Secret keys never exposed to frontend
    - Only public key_id returned
    
    **Request Example**:
    ```json
    {
        "amount": 50000,
        "currency": "INR",
        "receipt": "order_receipt_123",
        "notes": {
            "business_id": "123",
            "purpose": "subscription"
        }
    }
    ```
    
    **Response Example**:
    ```json
    {
        "order_id": "order_MN1O2P3Q4R5S",
        "amount": 50000,
        "currency": "INR",
        "key_id": "rzp_test_1a2b3c4d5e",
        "created_at": "2026-02-03T11:51:51Z"
    }
    ```
    """
    user_id = current_user.get("id") if current_user else None
    return await payment_service.create_order(db, order_data, user_id)


@router.post(
    "/verify",
    response_model=PaymentVerifyResponse,
    status_code=200,
    summary="Verify Payment Signature",
    description="Verify payment signature after successful payment. This is the CRITICAL security step.",
    responses={
        200: {"description": "Payment verified successfully"},
        400: {"model": PaymentErrorResponse, "description": "Signature verification failed"},
        404: {"model": PaymentErrorResponse, "description": "Payment not found"}
    }
)
async def verify_payment(
    payment_data: PaymentVerify,
    db: AsyncSession = Depends(get_db)
):
    """
    Verify payment signature - CRITICAL SECURITY ENDPOINT
    
    **Performance SLA**: < 10ms
    
    **Security**:
    - HMAC-SHA256 signature verification
    - Constant-time comparison (prevents timing attacks)
    - Never trust frontend success alone
    
    **⚠️ IMPORTANT**: This endpoint MUST be called after payment success.
    Only verified payments are marked as successful in the database.
    
    **Request Example**:
    ```json
    {
        "order_id": "order_MN1O2P3Q4R5S",
        "payment_id": "pay_XY1Z2A3B4C5D",
        "signature": "abc123def456..."
    }
    ```
    
    **Response Example**:
    ```json
    {
        "status": "verified",
        "payment_id": "pay_XY1Z2A3B4C5D",
        "amount": 50000,
        "currency": "INR",
        "verified_at": "2026-02-03T11:52:15Z"
    }
    ```
    """
    return await payment_service.verify_payment(db, payment_data)


@router.post(
    "/webhook",
    response_model=WebhookResponse,
    status_code=200,
    summary="Payment Gateway Webhook",
    description="Handle asynchronous payment gateway callbacks. Signature verified, idempotent processing.",
    responses={
        200: {"description": "Webhook received (always returned to prevent retries)"}
    }
)
async def payment_webhook(
    request: Request,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    x_razorpay_signature: Optional[str] = Header(None, alias="X-Razorpay-Signature")
):
    """
    Handle payment gateway webhooks
    
    **Security**:
    - Webhook signature verification
    - Idempotent processing (duplicate webhooks ignored)
    - Background task processing (non-blocking)
    
    **Events Handled**:
    - `payment.captured`: Payment successful
    - `payment.failed`: Payment failed
    
    **⚠️ IMPORTANT**: Always returns 200 OK to prevent webhook retries.
    Actual processing happens asynchronously.
    
    **Headers Required**:
    - `X-Razorpay-Signature`: HMAC signature for verification
    
    **Example Payload**:
    ```json
    {
        "event": "payment.captured",
        "entity": "event",
        "payload": {
            "payment": {
                "entity": {
                    "id": "pay_XY1Z2A3B4C5D",
                    "order_id": "order_MN1O2P3Q4R5S",
                    "amount": 50000,
                    "status": "captured"
                }
            }
        }
    }
    ```
    """
    # Read raw body for signature verification
    raw_body = await request.body()
    raw_payload = raw_body.decode('utf-8')
    
    # Parse JSON
    try:
        event_data = json.loads(raw_payload)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")
    
    if not x_razorpay_signature:
        raise HTTPException(status_code=400, detail="Missing webhook signature")
    
    # Process webhook in background (non-blocking)
    background_tasks.add_task(
        payment_service.process_webhook,
        db,
        event_data,
        x_razorpay_signature,
        raw_payload
    )
    
    # Always return 200 to prevent retries
    return WebhookResponse(
        status="received",
        event_id=event_data.get("id")
    )


@router.get(
    "/{payment_id}",
    response_model=PaymentDetailsResponse,
    status_code=200,
    summary="Get Payment Details",
    description="Retrieve payment details by payment_id or order_id",
    responses={
        200: {"description": "Payment found"},
        404: {"model": PaymentErrorResponse, "description": "Payment not found"}
    }
)
async def get_payment(
    payment_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[dict] = Depends(get_current_user)
):
    """
    Retrieve payment details
    
    **Authentication**: Required
    
    **Parameters**:
    - `payment_id`: Payment ID or Order ID
    
    **Response Example**:
    ```json
    {
        "id": 1,
        "order_id": "order_MN1O2P3Q4R5S",
        "payment_id": "pay_XY1Z2A3B4C5D",
        "amount": 50000,
        "currency": "INR",
        "status": "verified",
        "provider": "razorpay",
        "created_at": "2026-02-03T11:51:51Z",
        "verified_at": "2026-02-03T11:52:15Z"
    }
    ```
    """
    return await payment_service.get_payment_by_id(db, payment_id)


@router.get(
    "/health",
    status_code=200,
    summary="Payment Service Health Check",
    description="Check if payment service is configured correctly"
)
async def payment_health():
    """
    Health check for payment service
    
    **Returns**:
    - Service status
    - Gateway connection status
    - Configuration status
    """
    try:
        # Verify service is initialized
        _ = payment_service.key_id
        return {
            "status": "healthy",
            "service": "payment",
            "gateway": "razorpay",
            "configured": True
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "service": "payment",
            "error": str(e),
            "configured": False
        }
