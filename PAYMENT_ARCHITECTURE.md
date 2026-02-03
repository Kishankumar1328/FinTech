# 🔐 Payment API Integration - Architecture Document

## Executive Summary

This document outlines the **enterprise-grade payment gateway integration** for the FinTech platform, designed to meet production-level security, performance, and audit requirements.

---

## 🎯 Design Principles

1. **Security First**: All payment logic resides on backend; frontend never handles secrets
2. **Zero Trust**: Every payment is signature-verified before database storage
3. **Idempotency**: Webhooks are deduplicated to prevent double-processing
4. **Performance**: Sub-100ms order creation, async webhook processing
5. **Audit Trail**: Complete transaction history with timestamps and status changes

---

## 🏗️ System Architecture

### Payment Flow Diagram

```
┌─────────────┐
│   Frontend  │
│  (React)    │
└──────┬──────┘
       │ 1. POST /payments/create-order
       ▼
┌─────────────────────────────────────────┐
│         FastAPI Backend                 │
│  ┌────────────────────────────────┐    │
│  │  Payment Controller            │    │
│  │  - Create Order                │    │
│  │  - Verify Signature            │    │
│  │  - Handle Webhooks             │    │
│  └────────┬───────────────────────┘    │
│           │                             │
│  ┌────────▼───────────────────────┐    │
│  │  Payment Service               │    │
│  │  - Business logic              │    │
│  │  - Signature verification      │    │
│  │  - Gateway API calls           │    │
│  └────────┬───────────────────────┘    │
│           │                             │
│  ┌────────▼───────────────────────┐    │
│  │  PostgreSQL Database           │    │
│  │  - payments table              │    │
│  │  - webhook_logs table          │    │
│  └────────────────────────────────┘    │
└──────┬──────────────────────────────────┘
       │ 2. Create order with Razorpay/Stripe
       ▼
┌─────────────────┐
│  Payment Gateway│
│  (Razorpay)     │
└──────┬──────────┘
       │ 3. Return order_id
       │
       │ 5. Webhook callback (async)
       ▼
    Backend
```

---

## 🔒 Security Architecture

### 1. **Secret Key Management**
- All API keys stored in `.env` file (never committed to Git)
- Separate keys for test/production environments
- Backend exclusively handles secret keys
- Frontend only receives public `key_id` for checkout

### 2. **Signature Verification**
```python
# Every payment MUST pass signature verification
signature = hmac.new(
    secret_key.encode(),
    f"{order_id}|{payment_id}".encode(),
    hashlib.sha256
).hexdigest()

if signature != received_signature:
    raise SecurityException("Payment signature verification failed")
```

### 3. **Webhook Security**
- Webhook signature verification using gateway's secret
- Idempotency key tracking to prevent duplicate processing
- IP whitelist validation (optional, gateway-dependent)
- Rate limiting on webhook endpoints

### 4. **Database Security**
- Encrypted sensitive fields (card last 4 digits, if stored)
- No full card details stored (PCI-DSS compliance)
- Audit logs for all payment state changes
- Soft deletes for compliance

---

## 📊 Database Schema

### **payments** Table
```sql
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(255) UNIQUE NOT NULL,
    payment_id VARCHAR(255) UNIQUE,
    user_id INTEGER REFERENCES users(id),
    amount INTEGER NOT NULL, -- in smallest currency unit (paise/cents)
    currency VARCHAR(3) DEFAULT 'INR',
    status VARCHAR(50) DEFAULT 'created',
    provider VARCHAR(50) DEFAULT 'razorpay',
    receipt VARCHAR(255),
    notes JSONB,
    
    -- Verification fields
    signature VARCHAR(512),
    verified_at TIMESTAMP,
    
    -- Gateway response
    gateway_response JSONB,
    
    -- Audit fields
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    -- Indexes
    INDEX idx_order_id (order_id),
    INDEX idx_payment_id (payment_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
);
```

### **webhook_logs** Table
```sql
CREATE TABLE webhook_logs (
    id SERIAL PRIMARY KEY,
    event_id VARCHAR(255) UNIQUE NOT NULL, -- Idempotency key
    event_type VARCHAR(100) NOT NULL,
    payment_id VARCHAR(255),
    payload JSONB NOT NULL,
    signature VARCHAR(512) NOT NULL,
    signature_verified BOOLEAN DEFAULT FALSE,
    processed BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    
    INDEX idx_event_id (event_id),
    INDEX idx_payment_id (payment_id),
    INDEX idx_processed (processed)
);
```

---

## 🚀 API Endpoints

### 1. **POST /api/v1/payments/create-order**
**Purpose**: Create a new payment order

**Request**:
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

**Response** (Success - 201):
```json
{
  "order_id": "order_MN1O2P3Q4R5S",
  "amount": 50000,
  "currency": "INR",
  "key_id": "rzp_test_1a2b3c4d5e",
  "created_at": "2026-02-03T11:51:51Z"
}
```

**Performance SLA**: < 100ms

---

### 2. **POST /api/v1/payments/verify**
**Purpose**: Verify payment signature after successful payment

**Request**:
```json
{
  "order_id": "order_MN1O2P3Q4R5S",
  "payment_id": "pay_XY1Z2A3B4C5D",
  "signature": "abc123def456..."
}
```

**Response** (Success - 200):
```json
{
  "status": "verified",
  "payment_id": "pay_XY1Z2A3B4C5D",
  "amount": 50000,
  "currency": "INR",
  "verified_at": "2026-02-03T11:52:15Z"
}
```

**Performance SLA**: < 10ms (signature verification is CPU-bound)

---

### 3. **POST /api/v1/payments/webhook**
**Purpose**: Handle asynchronous payment gateway callbacks

**Headers**:
```
X-Razorpay-Signature: <webhook_signature>
```

**Request**:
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

**Response**: 200 OK (always, to prevent retries)

**Processing**: Async via background task

---

### 4. **GET /api/v1/payments/{payment_id}**
**Purpose**: Retrieve payment details

**Response**:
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

---

## ⚡ Performance Optimizations

1. **Database Connection Pooling**: Reuse connections (pool_size=20)
2. **Async I/O**: All database and API calls are async
3. **Minimal Payloads**: Only essential fields in responses
4. **Indexed Queries**: All lookups use indexed columns
5. **Background Jobs**: Webhooks processed asynchronously

---

## 🛡️ Error Handling

### Error Response Format
```json
{
  "error": {
    "code": "PAYMENT_VERIFICATION_FAILED",
    "message": "Payment signature verification failed",
    "timestamp": "2026-02-03T11:52:15Z"
  }
}
```

### Error Codes
- `ORDER_CREATION_FAILED`: Gateway API error
- `PAYMENT_VERIFICATION_FAILED`: Signature mismatch
- `PAYMENT_NOT_FOUND`: Invalid payment_id
- `DUPLICATE_WEBHOOK`: Already processed
- `INVALID_WEBHOOK_SIGNATURE`: Webhook verification failed

---

## 🧪 Testing Strategy

### Test Mode
- Use Razorpay/Stripe test API keys
- Simulate success/failure scenarios
- Test card numbers: `4111 1111 1111 1111` (success)

### Test Cases
1. ✅ Create order successfully
2. ✅ Verify valid payment signature
3. ❌ Reject invalid signature
4. ✅ Handle webhook idempotently
5. ❌ Reject duplicate webhooks
6. ✅ Handle gateway timeout gracefully

---

## 📋 Compliance Checklist

- [x] No secret keys in frontend
- [x] Signature verification for all payments
- [x] Webhook signature verification
- [x] No PCI data stored (card numbers, CVV)
- [x] Encrypted database connections
- [x] Audit trail for all transactions
- [x] Idempotent webhook processing
- [x] Error logging without sensitive data
- [x] HTTPS-only in production
- [x] Rate limiting on payment endpoints

---

## 🚀 Deployment Checklist

1. **Environment Variables**:
   - `RAZORPAY_KEY_ID` (public)
   - `RAZORPAY_KEY_SECRET` (private)
   - `RAZORPAY_WEBHOOK_SECRET`
   - `DATABASE_URL`

2. **Database Migration**:
   - Run Alembic migrations for `payments` and `webhook_logs` tables

3. **Gateway Configuration**:
   - Enable webhooks in Razorpay dashboard
   - Set webhook URL: `https://your-domain.com/api/v1/payments/webhook`
   - Configure webhook events: `payment.captured`, `payment.failed`

4. **Monitoring**:
   - Set up alerts for failed payments
   - Monitor webhook processing delays
   - Track signature verification failures

---

## 📚 References

- [Razorpay Payment Gateway](https://razorpay.com/docs/payments/server-integration/)
- [Razorpay Webhooks](https://razorpay.com/docs/webhooks/)
- [FastAPI Async Database](https://fastapi.tiangolo.com/advanced/async-sql-databases/)
- [SQLAlchemy Async](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)

---

**Document Version**: 1.0  
**Last Updated**: 2026-02-03  
**Author**: Antigravity AI - FinTech Integration Team
