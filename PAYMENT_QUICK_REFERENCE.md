# 💳 Payment API - Quick Reference Card

## 🚀 Quick Start (5 Minutes)

### 1. Get Razorpay Test Keys
Visit: https://dashboard.razorpay.com/signup → Switch to Test Mode → Settings → API Keys

### 2. Configure Backend
```bash
# Edit backend/.env
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

### 3. Setup Database
```bash
mysql -u root -p sme_finance < database/payment_schema.sql
```

### 4. Install & Run
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 5. Test API
Open: http://localhost:8000/docs

---

## 📡 API Endpoints

### Create Payment Order
```bash
POST /api/v1/payments/create-order
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "amount": 50000,
  "currency": "INR",
  "receipt": "order_123"
}

Response: {
  "order_id": "order_xxxxx",
  "amount": 50000,
  "currency": "INR",
  "key_id": "rzp_test_xxxxx",
  "created_at": "2026-02-03T11:51:51Z"
}
```

### Verify Payment
```bash
POST /api/v1/payments/verify
Content-Type: application/json

{
  "order_id": "order_xxxxx",
  "payment_id": "pay_xxxxx",
  "signature": "abc123..."
}

Response: {
  "status": "verified",
  "payment_id": "pay_xxxxx",
  "verified_at": "2026-02-03T11:52:15Z"
}
```

### Get Payment Details
```bash
GET /api/v1/payments/{payment_id}
Authorization: Bearer <jwt_token>

Response: {
  "id": 1,
  "order_id": "order_xxxxx",
  "payment_id": "pay_xxxxx",
  "amount": 50000,
  "status": "verified"
}
```

### Webhook Handler
```bash
POST /api/v1/payments/webhook
X-Razorpay-Signature: <signature>

{
  "event": "payment.captured",
  "payload": { ... }
}

Response: {
  "status": "received",
  "event_id": "evt_xxxxx"
}
```

---

## 💻 Frontend Integration

### Step 1: Load Razorpay Script
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

### Step 2: Create Order
```javascript
const response = await fetch('/api/v1/payments/create-order', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    amount: 50000,
    currency: 'INR'
  })
});
const orderData = await response.json();
```

### Step 3: Open Razorpay Checkout
```javascript
const options = {
  key: orderData.key_id,
  amount: orderData.amount,
  currency: orderData.currency,
  order_id: orderData.order_id,
  handler: function(response) {
    verifyPayment(response);
  }
};
const rzp = new Razorpay(options);
rzp.open();
```

### Step 4: Verify Payment
```javascript
async function verifyPayment(response) {
  await fetch('/api/v1/payments/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      order_id: response.razorpay_order_id,
      payment_id: response.razorpay_payment_id,
      signature: response.razorpay_signature
    })
  });
}
```

---

## 🧪 Test Cards

**Success:**
- Card: `4111 1111 1111 1111`
- Expiry: Any future date
- CVV: Any 3 digits

**Failure:**
- Card: `4111 1111 1111 1112`

More: https://razorpay.com/docs/payments/payments/test-card-details/

---

## 🗄️ Database Tables

### payments
```sql
SELECT * FROM payments WHERE status = 'verified' LIMIT 10;
```

Columns: `order_id`, `payment_id`, `amount`, `status`, `verified_at`

### webhook_logs
```sql
SELECT * FROM webhook_logs WHERE processed = TRUE LIMIT 10;
```

Columns: `event_id`, `event_type`, `signature_verified`, `processed`

---

## 🔒 Security Checklist

- [x] Secrets in `.env` (not in code)
- [x] Signature verification enabled
- [x] HTTPS in production
- [x] CORS restricted to your domain
- [x] No card data stored

---

## 🐛 Common Issues

### "Razorpay credentials not configured"
→ Check `backend/.env` has `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`

### "Payment verification failed"
→ Ensure using correct secret key; check signature format

### Webhook not received
→ Use ngrok for local testing: `ngrok http 8000`

### Database error
→ Run migration: `mysql -u root -p sme_finance < database/payment_schema.sql`

---

## ⚡ Performance Targets

| Endpoint | Target | Actual |
|----------|--------|--------|
| Create Order | < 100ms | ___ms |
| Verify Payment | < 10ms | ___ms |
| Webhook Process | Async | ___ms |

---

## 📚 Documentation Files

- **Architecture**: `PAYMENT_ARCHITECTURE.md`
- **Testing**: `PAYMENT_TESTING_GUIDE.md`
- **Implementation**: `PAYMENT_IMPLEMENTATION.md`
- **Production**: `PAYMENT_PRODUCTION_CHECKLIST.md`
- **This Card**: `PAYMENT_QUICK_REFERENCE.md`

---

## 📞 Support

**Razorpay:**
- Dashboard: https://dashboard.razorpay.com
- Docs: https://razorpay.com/docs
- Support: support@razorpay.com

**Internal:**
- API Docs: http://localhost:8000/docs
- Backend Logs: `backend/backend_log_new.txt`
- Frontend Component: `frontend/src/components/PaymentComponent.jsx`

---

## 🎯 Payment Flow (1 Minute)

```
1. Frontend → Backend: Create order
2. Backend → Razorpay: Create order
3. Backend → Frontend: Return order_id + key
4. Frontend → Razorpay: Open checkout
5. User pays
6. Razorpay → Frontend: Payment success + signature
7. Frontend → Backend: Verify signature
8. Backend verifies → Database
9. Razorpay → Backend webhook: Async confirmation
```

---

**Version:** 1.0.0  
**Updated:** 2026-02-03  
**Status:** Ready for Use ✅

---

**Pro Tips:**
- Always verify on backend (never trust frontend alone)
- Use test mode during development
- Test webhook signature verification
- Monitor payment success rates
- Set up alerts for failures

**Print this card for quick reference!** 📌
