# 🧪 Payment API Testing Guide

## Overview

This guide helps you **test the payment integration** locally using Razorpay's test mode. All transactions are simulated - no real money involved.

---

## 🔑 Setup Test Credentials

### 1. Get Razorpay Test Keys

1. Visit [Razorpay Dashboard](https://dashboard.razorpay.com/signup)
2. Create a free account
3. Switch to **Test Mode** (toggle in top-right)
4. Go to **Settings → API Keys**
5. Generate test keys:
   - `Key ID` (starts with `rzp_test_`)
   - `Key Secret`

### 2. Configure Backend

Update `backend/.env`:

```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_secret_key_here
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here
PAYMENT_CURRENCY=INR
PAYMENT_ENVIRONMENT=test
```

### 3. Configure Webhook

1. In Razorpay Dashboard, go to **Settings → Webhooks**
2. Add webhook URL: `http://localhost:8000/api/v1/payments/webhook`
   - For production: `https://your-domain.com/api/v1/payments/webhook`
3. Select events:
   - ✅ `payment.captured`
   - ✅ `payment.failed`
4. Copy the **Webhook Secret** to `.env` file

---

## 🚀 Running the Backend

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Run Database Migrations

```bash
# Initialize Alembic (first time only)
alembic init alembic

# Run migration
alembic upgrade head
```

### 3. Start Backend Server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 4. Verify Setup

Open browser: http://localhost:8000/docs

You should see:
- ✅ `/api/v1/payments/create-order`
- ✅ `/api/v1/payments/verify`
- ✅ `/api/v1/payments/webhook`
- ✅ `/api/v1/payments/{payment_id}`

---

## 🧪 API Testing

### Test 1: Create Payment Order

**Request:**
```bash
curl -X POST http://localhost:8000/api/v1/payments/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50000,
    "currency": "INR",
    "receipt": "test_receipt_001",
    "notes": {
      "test": "true",
      "purpose": "testing"
    }
  }'
```

**Expected Response:**
```json
{
  "order_id": "order_MN1O2P3Q4R5S",
  "amount": 50000,
  "currency": "INR",
  "key_id": "rzp_test_xxxxxxxx",
  "created_at": "2026-02-03T11:51:51Z",
  "receipt": "test_receipt_001"
}
```

✅ **Performance Check**: Response time < 100ms

---

### Test 2: Simulate Payment (Frontend)

Use the `order_id` from Test 1:

```javascript
// Frontend code (React/JavaScript)
const options = {
  key: "rzp_test_xxxxxxxx", // From create-order response
  amount: 50000,
  currency: "INR",
  name: "FinTech Platform",
  description: "Test Transaction",
  order_id: "order_MN1O2P3Q4R5S", // From create-order response
  handler: function (response) {
    // Payment successful - now verify
    verifyPayment(response);
  },
  prefill: {
    name: "Test User",
    email: "test@example.com",
    contact: "9999999999"
  },
  theme: {
    color: "#3399cc"
  }
};

const rzp = new Razorpay(options);
rzp.open();
```

**Test Card Details:**
- **Card Number**: `4111 1111 1111 1111`
- **Expiry**: Any future date (e.g., `12/25`)
- **CVV**: Any 3 digits (e.g., `123`)

---

### Test 3: Verify Payment Signature

**Request:**
```bash
curl -X POST http://localhost:8000/api/v1/payments/verify \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "order_MN1O2P3Q4R5S",
    "payment_id": "pay_XY1Z2A3B4C5D",
    "signature": "abc123def456..."
  }'
```

**Expected Response (Success):**
```json
{
  "status": "verified",
  "payment_id": "pay_XY1Z2A3B4C5D",
  "order_id": "order_MN1O2P3Q4R5S",
  "amount": 50000,
  "currency": "INR",
  "verified_at": "2026-02-03T11:52:15Z"
}
```

**Expected Response (Failure - Invalid Signature):**
```json
{
  "error": {
    "code": "PAYMENT_VERIFICATION_FAILED",
    "message": "Payment signature verification failed. This payment cannot be trusted.",
    "timestamp": "2026-02-03T11:52:15Z"
  }
}
```

✅ **Performance Check**: Response time < 10ms

---

### Test 4: Retrieve Payment Details

**Request:**
```bash
curl -X GET http://localhost:8000/api/v1/payments/order_MN1O2P3Q4R5S \
  -H "Authorization: Bearer <your_jwt_token>"
```

**Expected Response:**
```json
{
  "id": 1,
  "order_id": "order_MN1O2P3Q4R5S",
  "payment_id": "pay_XY1Z2A3B4C5D",
  "user_id": 123,
  "amount": 50000,
  "currency": "INR",
  "status": "verified",
  "provider": "razorpay",
  "receipt": "test_receipt_001",
  "notes": {
    "test": "true",
    "purpose": "testing"
  },
  "created_at": "2026-02-03T11:51:51Z",
  "verified_at": "2026-02-03T11:52:15Z"
}
```

---

### Test 5: Webhook Simulation

Use Razorpay Dashboard to simulate webhooks:

1. Go to **Settings → Webhooks**
2. Click **Send Test Webhook**
3. Select event: `payment.captured`
4. Click **Send**

**Check Backend Logs:**
```
INFO: Webhook received: payment.captured
INFO: Signature verified: True
INFO: Payment updated: order_MN1O2P3Q4R5S → verified
```

---

## 🗃️ Database Verification

### Check Payments Table

```sql
SELECT 
  id,
  order_id,
  payment_id,
  amount,
  status,
  verified_at
FROM payments
ORDER BY created_at DESC
LIMIT 10;
```

**Expected Result:**
| id | order_id | payment_id | amount | status | verified_at |
|----|----------|------------|--------|--------|-------------|
| 1  | order_MN... | pay_XY... | 50000 | verified | 2026-02-03... |

### Check Webhook Logs

```sql
SELECT 
  id,
  event_id,
  event_type,
  signature_verified,
  processed,
  created_at
FROM webhook_logs
ORDER BY created_at DESC
LIMIT 10;
```

---

## 🔒 Security Testing

### Test Invalid Signature

**Request:**
```bash
curl -X POST http://localhost:8000/api/v1/payments/verify \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "order_MN1O2P3Q4R5S",
    "payment_id": "pay_XY1Z2A3B4C5D",
    "signature": "INVALID_SIGNATURE_12345"
  }'
```

**Expected:** ❌ 400 Bad Request  
**Message:** "Payment signature verification failed"

✅ **Security Check**: Backend rejects invalid signatures

---

### Test Duplicate Webhook

1. Send same webhook twice
2. Check `webhook_logs` table

**Expected:**
- First webhook: `processed = true`
- Second webhook: Ignored (duplicate `event_id`)

✅ **Security Check**: Idempotent webhook processing

---

## 📊 Performance Benchmarks

Run load tests:

```bash
# Install Apache Bench
sudo apt-get install apache2-utils  # Linux
brew install httpd  # macOS

# Test create-order endpoint
ab -n 1000 -c 10 -p order.json -T application/json \
  http://localhost:8000/api/v1/payments/create-order

# Test verify endpoint
ab -n 1000 -c 10 -p verify.json -T application/json \
  http://localhost:8000/api/v1/payments/verify
```

**Target Metrics:**
- Order creation: < 100ms (p95)
- Verification: < 10ms (p95)
- Throughput: > 100 req/sec

---

## 🐛 Troubleshooting

### Issue: "Razorpay credentials not configured"

**Solution:**
1. Check `.env` file exists in `backend/` directory
2. Verify `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set
3. Restart backend server

---

### Issue: "Payment signature verification failed"

**Solution:**
1. Ensure you're using the **same secret key** for creation and verification
2. Check signature format (should be HMAC-SHA256 hex string)
3. Verify order_id and payment_id are correct

---

### Issue: Webhook not received

**Solution:**
1. Check webhook URL is publicly accessible (use ngrok for local testing)
2. Verify webhook secret matches `.env` file
3. Check Razorpay dashboard for webhook delivery logs

---

### Issue: Database connection error

**Solution:**
1. Ensure PostgreSQL is running
2. Check `DATABASE_URL` in `.env`
3. Run migrations: `alembic upgrade head`

---

## 🎯 Test Checklist

Before deploying to production, verify:

- [ ] ✅ Create order - Success (< 100ms)
- [ ] ✅ Create order - Invalid amount rejected
- [ ] ✅ Verify payment - Valid signature accepted
- [ ] ❌ Verify payment - Invalid signature rejected
- [ ] ✅ Webhook - Successfully processed
- [ ] ✅ Webhook - Duplicate ignored
- [ ] ✅ Get payment - Returns correct data
- [ ] ❌ Get payment - 404 for non-existent payment
- [ ] ✅ Database - All fields populated correctly
- [ ] ✅ Logs - No sensitive data exposed

---

## 📚 Additional Resources

- [Razorpay Test Cards](https://razorpay.com/docs/payments/payments/test-card-details/)
- [Razorpay Webhooks Guide](https://razorpay.com/docs/webhooks/)
- [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/)
- [SQLAlchemy Async](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)

---

**Last Updated:** 2026-02-03  
**Environment:** Test/Sandbox  
**Status:** Ready for Testing ✅
