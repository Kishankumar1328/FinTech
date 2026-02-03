"""
Payment Service - Core Business Logic
Handles payment gateway integration, signature verification, and security
"""

import hmac
import hashlib
import razorpay
from typing import Optional, Dict, Any
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from fastapi import HTTPException, status

from app.core.config import settings
from app.models.payment import Payment, WebhookLog
from app.models.payment_schemas import (
    PaymentOrderCreate,
    PaymentVerify,
    PaymentOrderResponse,
    PaymentVerifyResponse,
    PaymentDetailsResponse
)


class PaymentService:
    """
    Secure payment service with Razorpay integration
    
    Security principles:
    - All secret keys stay on server
    - Signature verification for every payment
    - Idempotent webhook processing
    - No trust in frontend data
    """
    
    def __init__(self):
        """Initialize Razorpay client with credentials"""
        if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
            raise ValueError("Razorpay credentials not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env")
        
        self.client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
        self.key_id = settings.RAZORPAY_KEY_ID
        self.key_secret = settings.RAZORPAY_KEY_SECRET
        self.webhook_secret = settings.RAZORPAY_WEBHOOK_SECRET
    
    
    async def create_order(
        self,
        db: AsyncSession,
        order_data: PaymentOrderCreate,
        user_id: Optional[int] = None
    ) -> PaymentOrderResponse:
        """
        Create a payment order with Razorpay
        
        Performance target: < 100ms
        
        Args:
            db: Database session
            order_data: Order creation data
            user_id: Optional user ID for tracking
        
        Returns:
            PaymentOrderResponse with order_id and public key
        
        Raises:
            HTTPException: If order creation fails
        """
        try:
            # Create order with Razorpay API
            razorpay_order = self.client.order.create({
                "amount": order_data.amount,
                "currency": order_data.currency,
                "receipt": order_data.receipt or f"rcpt_{datetime.utcnow().timestamp()}",
                "notes": order_data.notes or {}
            })
            
            # Store order in database
            payment = Payment(
                order_id=razorpay_order["id"],
                user_id=user_id,
                amount=order_data.amount,
                currency=order_data.currency,
                status="created",
                provider="razorpay",
                receipt=razorpay_order.get("receipt"),
                notes=order_data.notes,
                gateway_response=razorpay_order
            )
            
            db.add(payment)
            await db.commit()
            await db.refresh(payment)
            
            # Return response with public key (safe to send to frontend)
            return PaymentOrderResponse(
                order_id=payment.order_id,
                amount=payment.amount,
                currency=payment.currency,
                key_id=self.key_id,  # Public key
                created_at=payment.created_at,
                receipt=payment.receipt
            )
        
        except razorpay.errors.BadRequestError as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "code": "ORDER_CREATION_FAILED",
                    "message": f"Failed to create payment order: {str(e)}",
                    "timestamp": datetime.utcnow().isoformat()
                }
            )
        except Exception as e:
            await db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail={
                    "code": "INTERNAL_ERROR",
                    "message": "An unexpected error occurred",
                    "timestamp": datetime.utcnow().isoformat()
                }
            )
    
    
    async def verify_payment(
        self,
        db: AsyncSession,
        payment_data: PaymentVerify
    ) -> PaymentVerifyResponse:
        """
        Verify payment signature - CRITICAL SECURITY FUNCTION
        
        Performance target: < 10ms (CPU-bound signature verification)
        
        Args:
            db: Database session
            payment_data: Payment verification data with signature
        
        Returns:
            PaymentVerifyResponse with verification status
        
        Raises:
            HTTPException: If signature verification fails or payment not found
        """
        # Performance: Signature verification first (fast, CPU-bound)
        if not self._verify_signature(
            order_id=payment_data.order_id,
            payment_id=payment_data.payment_id,
            signature=payment_data.signature
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "code": "PAYMENT_VERIFICATION_FAILED",
                    "message": "Payment signature verification failed. This payment cannot be trusted.",
                    "timestamp": datetime.utcnow().isoformat()
                }
            )
        
        # Fetch payment from database
        result = await db.execute(
            select(Payment).where(Payment.order_id == payment_data.order_id)
        )
        payment = result.scalar_one_or_none()
        
        if not payment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={
                    "code": "PAYMENT_NOT_FOUND",
                    "message": "Payment order not found",
                    "timestamp": datetime.utcnow().isoformat()
                }
            )
        
        # Update payment with verification details
        payment.payment_id = payment_data.payment_id
        payment.signature = payment_data.signature
        payment.status = "verified"
        payment.verified_at = datetime.utcnow()
        
        await db.commit()
        await db.refresh(payment)
        
        return PaymentVerifyResponse(
            status="verified",
            payment_id=payment.payment_id,
            order_id=payment.order_id,
            amount=payment.amount,
            currency=payment.currency,
            verified_at=payment.verified_at
        )
    
    
    def _verify_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        """
        Verify HMAC-SHA256 signature from Razorpay
        
        Security: This is the ONLY way to trust payment success
        Never trust frontend data alone
        
        Args:
            order_id: Payment gateway order ID
            payment_id: Payment gateway payment ID
            signature: HMAC signature from gateway
        
        Returns:
            True if signature is valid, False otherwise
        """
        try:
            # Create expected signature
            message = f"{order_id}|{payment_id}"
            expected_signature = hmac.new(
                self.key_secret.encode('utf-8'),
                message.encode('utf-8'),
                hashlib.sha256
            ).hexdigest()
            
            # Constant-time comparison to prevent timing attacks
            return hmac.compare_digest(expected_signature, signature)
        
        except Exception:
            return False
    
    
    async def verify_webhook_signature(self, payload: str, signature: str) -> bool:
        """
        Verify webhook signature from Razorpay
        
        Security: Prevents webhook spoofing/replay attacks
        
        Args:
            payload: Raw webhook payload (as string)
            signature: X-Razorpay-Signature header value
        
        Returns:
            True if signature is valid, False otherwise
        """
        try:
            expected_signature = hmac.new(
                self.webhook_secret.encode('utf-8'),
                payload.encode('utf-8'),
                hashlib.sha256
            ).hexdigest()
            
            return hmac.compare_digest(expected_signature, signature)
        
        except Exception:
            return False
    
    
    async def process_webhook(
        self,
        db: AsyncSession,
        event_data: Dict[str, Any],
        signature: str,
        raw_payload: str
    ) -> Dict[str, Any]:
        """
        Process payment webhook with idempotency
        
        Idempotency: Duplicate webhooks are safely ignored
        
        Args:
            db: Database session
            event_data: Parsed webhook event data
            signature: Webhook signature header
            raw_payload: Raw webhook body for signature verification
        
        Returns:
            Processing result
        """
        # Verify webhook signature
        signature_valid = await self.verify_webhook_signature(raw_payload, signature)
        
        # Extract event details
        event_id = event_data.get("id", f"evt_{datetime.utcnow().timestamp()}")
        event_type = event_data.get("event")
        
        # Check if webhook already processed (idempotency)
        result = await db.execute(
            select(WebhookLog).where(WebhookLog.event_id == event_id)
        )
        existing_webhook = result.scalar_one_or_none()
        
        if existing_webhook:
            return {
                "status": "duplicate",
                "event_id": event_id,
                "message": "Webhook already processed"
            }
        
        # Log webhook
        webhook_log = WebhookLog(
            event_id=event_id,
            event_type=event_type,
            payment_id=event_data.get("payload", {}).get("payment", {}).get("entity", {}).get("id"),
            payload=event_data,
            signature=signature,
            signature_verified=signature_valid,
            processed=False
        )
        
        db.add(webhook_log)
        await db.commit()
        
        # Only process if signature is valid
        if not signature_valid:
            webhook_log.error_message = "Invalid webhook signature"
            await db.commit()
            return {
                "status": "rejected",
                "event_id": event_id,
                "message": "Invalid signature"
            }
        
        # Process based on event type
        try:
            if event_type == "payment.captured":
                await self._handle_payment_captured(db, event_data)
            elif event_type == "payment.failed":
                await self._handle_payment_failed(db, event_data)
            
            webhook_log.processed = True
            webhook_log.processed_at = datetime.utcnow()
            await db.commit()
            
            return {
                "status": "processed",
                "event_id": event_id,
                "event_type": event_type
            }
        
        except Exception as e:
            webhook_log.error_message = str(e)
            await db.commit()
            raise
    
    
    async def _handle_payment_captured(self, db: AsyncSession, event_data: Dict[str, Any]):
        """Handle payment.captured webhook event"""
        payment_entity = event_data.get("payload", {}).get("payment", {}).get("entity", {})
        order_id = payment_entity.get("order_id")
        
        if not order_id:
            return
        
        result = await db.execute(
            select(Payment).where(Payment.order_id == order_id)
        )
        payment = result.scalar_one_or_none()
        
        if payment:
            payment.payment_id = payment_entity.get("id")
            payment.status = "verified"
            payment.verified_at = datetime.utcnow()
            payment.gateway_response = payment_entity
            await db.commit()
    
    
    async def _handle_payment_failed(self, db: AsyncSession, event_data: Dict[str, Any]):
        """Handle payment.failed webhook event"""
        payment_entity = event_data.get("payload", {}).get("payment", {}).get("entity", {})
        order_id = payment_entity.get("order_id")
        
        if not order_id:
            return
        
        result = await db.execute(
            select(Payment).where(Payment.order_id == order_id)
        )
        payment = result.scalar_one_or_none()
        
        if payment:
            payment.payment_id = payment_entity.get("id")
            payment.status = "failed"
            payment.gateway_response = payment_entity
            await db.commit()
    
    
    async def get_payment_by_id(
        self,
        db: AsyncSession,
        payment_id: str
    ) -> PaymentDetailsResponse:
        """
        Retrieve payment details by payment_id or order_id
        
        Args:
            db: Database session
            payment_id: Payment ID or Order ID
        
        Returns:
            PaymentDetailsResponse
        
        Raises:
            HTTPException: If payment not found
        """
        result = await db.execute(
            select(Payment).where(
                (Payment.payment_id == payment_id) | (Payment.order_id == payment_id)
            )
        )
        payment = result.scalar_one_or_none()
        
        if not payment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={
                    "code": "PAYMENT_NOT_FOUND",
                    "message": "Payment not found",
                    "timestamp": datetime.utcnow().isoformat()
                }
            )
        
        return PaymentDetailsResponse.model_validate(payment)


# Singleton instance
payment_service = PaymentService()
