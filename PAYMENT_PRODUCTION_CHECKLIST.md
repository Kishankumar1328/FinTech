# 🚀 Payment Integration - Production Deployment Checklist

## 📋 Pre-Deployment Checklist

Before deploying the payment integration to production, verify ALL items below:

---

## ✅ 1. Environment Configuration

### API Keys (CRITICAL)

- [ ] Switch from **test** to **live** Razorpay credentials
- [ ] Obtain live API keys from [Razorpay Dashboard → API Keys](https://dashboard.razorpay.com/app/keys)
- [ ] Update `.env` file:
  ```env
  RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxxxxx
  RAZORPAY_KEY_SECRET=your_live_secret_key
  RAZORPAY_WEBHOOK_SECRET=your_live_webhook_secret
  PAYMENT_ENVIRONMENT=live
  ```
- [ ] **NEVER commit `.env` file to Git** - Add to `.gitignore`
- [ ] Verify environment variables are loaded correctly

### Database Configuration

- [ ] Production database URL configured
- [ ] Database uses SSL/TLS connection
- [ ] Database backups enabled (daily minimum)
- [ ] Connection pooling optimized (pool_size=20 recommended)
- [ ] Database user has minimum required permissions

---

## ✅ 2. Security Hardening

### HTTPS/SSL

- [ ] **Entire application served over HTTPS** (not HTTP)
- [ ] SSL certificate valid and not self-signed
- [ ] HSTS header enabled
- [ ] Redirect all HTTP traffic to HTTPS

### API Security

- [ ] CORS configured for production domains only (not `*`)
  ```python
  BACKEND_CORS_ORIGINS = ["https://yourdomain.com"]
  ```
- [ ] Rate limiting enabled on payment endpoints
- [ ] Request size limits enforced
- [ ] API authentication required for all payment endpoints
- [ ] JWT tokens expire appropriately (30 minutes recommended)

### Secret Management

- [ ] All secrets in environment variables (not hardcoded)
- [ ] `.env` file excluded from version control
- [ ] Use secret management service (AWS Secrets Manager, Azure Key Vault, etc.)
- [ ] Rotate secrets regularly (every 90 days minimum)

### Code Security

- [ ] No debug mode in production (`DEBUG=False`)
- [ ] No stack traces exposed to clients
- [ ] Input validation on all endpoints
- [ ] SQL injection protection (use parameterized queries)
- [ ] XSS protection headers enabled

---

## ✅ 3. Webhook Configuration

### Razorpay Webhook Setup

- [ ] Configure webhook URL in Razorpay Dashboard
  - URL format: `https://yourdomain.com/api/v1/payments/webhook`
- [ ] Enable required events:
  - [x] `payment.captured`
  - [x] `payment.failed`
  - [x] `payment.authorized`
  - [x] `refund.created` (if using refunds)
- [ ] Copy webhook secret to production `.env`
- [ ] Test webhook delivery using Razorpay's test webhook feature

### Webhook Security

- [ ] Webhook signature verification enabled
- [ ] Idempotency key checking implemented
- [ ] Webhook endpoint has rate limiting
- [ ] Failed webhook retries configured (Razorpay retries automatically)

---

## ✅ 4. Database Migration

### Migration Execution

- [ ] Test migration on staging database first
- [ ] Backup production database before migration
- [ ] Run migration during low-traffic period
- [ ] Verify migration completed successfully
  ```bash
  alembic upgrade head
  ```
- [ ] Verify tables created:
  ```sql
  SHOW TABLES LIKE '%payment%';
  ```
- [ ] Verify indexes created:
  ```sql
  SHOW INDEX FROM payments;
  SHOW INDEX FROM webhook_logs;
  ```

### Data Integrity

- [ ] Foreign key constraints working
- [ ] Default values set correctly
- [ ] Indexes improving query performance (run EXPLAIN queries)

---

## ✅ 5. Testing in Production

### Smoke Tests

- [ ] Create test payment order (small amount)
- [ ] Complete payment successfully
- [ ] Verify signature validation works
- [ ] Check database entry created
- [ ] Verify webhook received and processed
- [ ] Test payment retrieval endpoint
- [ ] **Refund test payment** to avoid charges

### Error Scenarios

- [ ] Test invalid signature rejection
- [ ] Test duplicate webhook handling
- [ ] Test payment not found (404)
- [ ] Test invalid amount rejection
- [ ] Test gateway timeout handling

---

## ✅ 6. Monitoring & Logging

### Application Logging

- [ ] Payment creation logged (without sensitive data)
- [ ] Payment verification logged
- [ ] Webhook processing logged
- [ ] Errors logged with context (without exposing secrets)
- [ ] Log aggregation service configured (ELK, Datadog, etc.)

### Alerts

- [ ] Alert on payment verification failures
- [ ] Alert on webhook signature verification failures
- [ ] Alert on high error rates (> 5%)
- [ ] Alert on slow payment API responses (> 200ms)
- [ ] Alert on database connection failures

### Metrics

- [ ] Payment success rate tracked
- [ ] Average payment amount tracked
- [ ] Payment processing time tracked (p50, p95, p99)
- [ ] Webhook processing delay tracked
- [ ] Failed payment reasons tracked

---

## ✅ 7. Performance Optimization

### Backend Performance

- [ ] Database connection pooling enabled
- [ ] Async I/O used for all database operations
- [ ] API response times < 100ms (order creation)
- [ ] API response times < 10ms (signature verification)
- [ ] GZip compression enabled

### Load Testing

- [ ] Load test with 100 concurrent users
- [ ] Load test with expected peak traffic (2x normal)
- [ ] Verify no memory leaks under load
- [ ] Verify database connection pool handles load
- [ ] Test webhook processing under high volume

---

## ✅ 8. Compliance & Legal

### PCI-DSS Compliance

- [ ] **No card data stored** (PCI-DSS requirement)
- [ ] No CVV stored
- [ ] No full card numbers logged
- [ ] Payment gateway handles card data (not your server)

### Data Protection

- [ ] User data encrypted at rest
- [ ] Database connections encrypted (SSL/TLS)
- [ ] Sensitive logs excluded from monitoring
- [ ] GDPR compliance verified (if applicable)
- [ ] Data retention policy implemented

### Audit Trail

- [ ] All payment attempts logged
- [ ] Payment status changes logged
- [ ] User actions logged (who initiated payment)
- [ ] Webhook processing logged
- [ ] Logs retained for compliance period (7 years for financial)

---

## ✅ 9. Disaster Recovery

### Backup Strategy

- [ ] Database backups automated (daily minimum)
- [ ] Backup retention policy defined (30 days minimum)
- [ ] Backup restoration tested
- [ ] Point-in-time recovery enabled
- [ ] Off-site backup storage configured

### Failure Scenarios

- [ ] Database failure - fallback plan
- [ ] Payment gateway downtime - user communication plan
- [ ] Webhook delivery failure - manual verification process
- [ ] Server outage - high availability setup (multiple instances)

---

## ✅ 10. Documentation

### Internal Documentation

- [ ] Architecture diagram updated
- [ ] API documentation published (Swagger/OpenAPI)
- [ ] Runbook created for common issues
- [ ] Incident response plan documented
- [ ] On-call rotation defined

### User Documentation

- [ ] Payment flow explained to users
- [ ] FAQ created for common payment issues
- [ ] Support contact information provided
- [ ] Refund policy documented
- [ ] Terms of service updated

---

## ✅ 11. Rollback Plan

### Rollback Preparation

- [ ] Previous version tagged in Git
- [ ] Database rollback script prepared
- [ ] Feature flag to disable payment (if needed)
- [ ] Rollback testing completed on staging
- [ ] Team briefed on rollback procedure

---

## ✅ 12. Post-Deployment

### Immediate (First 24 Hours)

- [ ] Monitor error rates continuously
- [ ] Monitor payment success rates
- [ ] Monitor webhook processing
- [ ] Check database for anomalies
- [ ] Verify alerts firing correctly

### First Week

- [ ] Daily review of payment metrics
- [ ] Review user feedback
- [ ] Analyze failed payments (why?)
- [ ] Optimize based on real data
- [ ] Document any issues found

### First Month

- [ ] Monthly security audit
- [ ] Review and optimize database queries
- [ ] Analyze cost (Razorpay fees)
- [ ] User satisfaction survey
- [ ] Plan feature improvements

---

## 🚨 Critical Production Settings

### Environment Variables (Production)

```env
# Database (Production)
DATABASE_URL=postgresql+asyncpg://user:pass@prod-db.example.com:5432/fintech

# Security
SECRET_KEY=use-openssl-rand-hex-32-to-generate-this
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS (Production domains only)
BACKEND_CORS_ORIGINS=["https://yourdomain.com","https://www.yourdomain.com"]

# Payment Gateway (LIVE CREDENTIALS)
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_live_secret_key
RAZORPAY_WEBHOOK_SECRET=your_live_webhook_secret
PAYMENT_CURRENCY=INR
PAYMENT_ENVIRONMENT=live

# Monitoring
SENTRY_DSN=your_sentry_dsn  # Error tracking
LOG_LEVEL=INFO
```

---

## 📊 Success Metrics

After deployment, track these KPIs:

| Metric | Target | Critical Threshold |
|--------|--------|-------------------|
| Payment Success Rate | > 95% | < 85% |
| API Response Time (p95) | < 100ms | > 200ms |
| Webhook Processing Delay | < 5s | > 30s |
| Error Rate | < 1% | > 5% |
| Database Query Time | < 50ms | > 100ms |

---

## 🎯 Go-Live Approval

**Sign-off required from:**

- [ ] Backend Engineer
- [ ] Security Officer
- [ ] Database Administrator
- [ ] DevOps Engineer
- [ ] Product Manager
- [ ] Legal/Compliance Team

---

## 📞 Emergency Contacts

**Payment Gateway:**
- Razorpay Support: support@razorpay.com
- Razorpay Phone: +91-80-6891-4444

**Internal:**
- On-call Engineer: [Your number]
- Backup Engineer: [Backup number]
- Database Admin: [DBA number]

---

## ✅ Final Verification

**Before going live, run this final checklist:**

```bash
# 1. Verify environment
echo $RAZORPAY_KEY_ID  # Should start with rzp_live_
echo $PAYMENT_ENVIRONMENT  # Should be 'live'

# 2. Test payment endpoint
curl https://yourdomain.com/api/v1/payments/health

# 3. Verify database tables
mysql -u user -p -e "SHOW TABLES LIKE '%payment%';"

# 4. Check SSL certificate
curl -I https://yourdomain.com  # Should return 200, not redirect

# 5. Test webhook endpoint
# Use Razorpay dashboard to send test webhook
```

---

## 🎉 Deployment Complete!

**After successful deployment:**

1. ✅ Send test payment
2. ✅ Monitor for 1 hour continuously
3. ✅ Announce to users
4. ✅ Document any issues
5. ✅ Celebrate! 🍾

---

**Document Version:** 1.0  
**Last Updated:** 2026-02-03  
**Status:** Production Ready ✅  
**Next Review:** [Set quarterly review date]
