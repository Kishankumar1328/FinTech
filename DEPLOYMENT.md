# 🚢 Deployment Guide

## SME Financial Health Assessment Platform

This guide covers multiple deployment options from local development to production cloud deployment.

---

## 📋 Table of Contents
1. [Local Development](#local-development)
2. [Docker Deployment](#docker-deployment)
3. [Production Deployment](#production-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Troubleshooting](#troubleshooting)

---

## 🏠 Local Development

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+
- Ollama (optional)

### Quick Start
```powershell
# One command to rule them all
.\start-all.ps1
```

### Manual Start
```powershell
# Terminal 1 - Backend
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

**Access:**
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## 🐳 Docker Deployment

### Option 1: Docker Compose (Recommended)

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Services Started:**
- PostgreSQL: `localhost:5432`
- Backend: `localhost:8000`
- Frontend: `localhost:80`

### Option 2: Individual Containers

```bash
# Build backend
cd backend
docker build -t sme-finance-backend .
docker run -p 8000:8000 sme-finance-backend

# Build frontend
cd frontend
docker build -t sme-finance-frontend .
docker run -p 80:80 sme-finance-frontend
```

### Docker Commands Reference
```bash
# View running containers
docker ps

# View logs
docker logs sme_finance_backend
docker logs sme_finance_frontend

# Stop containers
docker stop sme_finance_backend sme_finance_frontend

# Remove containers
docker rm sme_finance_backend sme_finance_frontend

# Remove images
docker rmi sme-finance-backend sme-finance-frontend
```

---

## ☁️ Production Deployment

### AWS Deployment

#### 1. Database (RDS)
```bash
# Create PostgreSQL RDS instance
aws rds create-db-instance \
  --db-instance-identifier sme-finance-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password YourSecurePassword \
  --allocated-storage 20
```

#### 2. Backend (ECS/Fargate)
```bash
# Build and push to ECR
aws ecr create-repository --repository-name sme-finance-backend
docker build -t sme-finance-backend ./backend
docker tag sme-finance-backend:latest <account-id>.dkr.ecr.<region>.amazonaws.com/sme-finance-backend:latest
docker push <account-id>.dkr.ecr.<region>.amazonaws.com/sme-finance-backend:latest

# Deploy to ECS
# (Use AWS Console or CloudFormation)
```

#### 3. Frontend (S3 + CloudFront)
```bash
# Build frontend
cd frontend
npm run build

# Upload to S3
aws s3 sync dist/ s3://sme-finance-frontend

# Create CloudFront distribution
# (Use AWS Console)
```

### Azure Deployment

#### 1. Database (Azure Database for PostgreSQL)
```bash
az postgres server create \
  --resource-group sme-finance-rg \
  --name sme-finance-db \
  --location eastus \
  --admin-user adminuser \
  --admin-password YourSecurePassword \
  --sku-name B_Gen5_1
```

#### 2. Backend (Azure Container Instances)
```bash
# Build and push to ACR
az acr create --resource-group sme-finance-rg --name smefinanceacr --sku Basic
docker build -t sme-finance-backend ./backend
docker tag sme-finance-backend smefinanceacr.azurecr.io/backend:latest
docker push smefinanceacr.azurecr.io/backend:latest

# Deploy container
az container create \
  --resource-group sme-finance-rg \
  --name sme-finance-backend \
  --image smefinanceacr.azurecr.io/backend:latest \
  --ports 8000
```

#### 3. Frontend (Azure Static Web Apps)
```bash
# Deploy using Azure Static Web Apps CLI
cd frontend
npm run build
az staticwebapp create \
  --name sme-finance-frontend \
  --resource-group sme-finance-rg \
  --source dist
```

### Heroku Deployment (Simple)

#### Backend
```bash
# Login to Heroku
heroku login

# Create app
heroku create sme-finance-backend

# Add PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Deploy
git subtree push --prefix backend heroku main

# Set environment variables
heroku config:set SECRET_KEY=your-secret-key
```

#### Frontend
```bash
# Create app
heroku create sme-finance-frontend

# Add buildpack
heroku buildpacks:set heroku/nodejs

# Deploy
git subtree push --prefix frontend heroku main
```

---

## ⚙️ Environment Configuration

### Backend (.env)
```env
# Production
DATABASE_URL=postgresql+asyncpg://user:pass@prod-db.example.com:5432/sme_finance
SECRET_KEY=<generate-with-openssl-rand-hex-32>
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS - Add your production domains
BACKEND_CORS_ORIGINS=["https://yourdomain.com","https://www.yourdomain.com"]

# AI
OLLAMA_BASE_URL=http://ollama-service:11434
OLLAMA_MODEL=mistral
```

### Frontend (.env.production)
```env
VITE_API_URL=https://api.yourdomain.com/api/v1
```

### Generate Secure Keys
```bash
# Secret key
openssl rand -hex 32

# JWT key
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

---

## 🔒 Security Checklist

### Before Production
- [ ] Change all default passwords
- [ ] Generate new SECRET_KEY
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Enable database encryption
- [ ] Set up firewall rules
- [ ] Enable rate limiting
- [ ] Set up monitoring/logging
- [ ] Configure backup strategy
- [ ] Enable DDoS protection

### Database Security
```sql
-- Create read-only user for analytics
CREATE USER analytics_user WITH PASSWORD 'secure_password';
GRANT SELECT ON ALL TABLES IN SCHEMA public TO analytics_user;

-- Enable SSL
ALTER SYSTEM SET ssl = on;
```

---

## 📊 Monitoring & Logging

### Application Logs
```python
# Add to backend/app/main.py
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('app.log'),
        logging.StreamHandler()
    ]
)
```

### Health Check Endpoint
```python
# Add to backend/app/main.py
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow(),
        "version": "1.0.0"
    }
```

### Monitoring Tools
- **Application**: New Relic, DataDog, Sentry
- **Infrastructure**: CloudWatch (AWS), Azure Monitor
- **Uptime**: UptimeRobot, Pingdom

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build and push Docker image
        run: |
          docker build -t backend ./backend
          docker push your-registry/backend:latest
      - name: Deploy to production
        run: |
          # Your deployment script

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build frontend
        run: |
          cd frontend
          npm install
          npm run build
      - name: Deploy to S3
        run: |
          aws s3 sync dist/ s3://your-bucket
```

---

## 🧪 Testing in Production

### Smoke Tests
```bash
# Health check
curl https://api.yourdomain.com/health

# API test
curl -X POST "https://api.yourdomain.com/api/v1/assessment/" \
  -H "Content-Type: application/json" \
  -d '{
    "revenue": 500000,
    "net_profit": 75000,
    "current_assets": 200000,
    "current_liabilities": 100000,
    "total_debt": 150000,
    "total_equity": 250000,
    "industry": "Retail"
  }'
```

---

## 🆘 Troubleshooting

### Common Issues

**Database Connection Failed**
```bash
# Check connection
psql -h your-db-host -U postgres -d sme_finance

# Test from container
docker exec -it sme_finance_backend psql $DATABASE_URL
```

**CORS Errors**
```python
# Update backend/app/core/config.py
BACKEND_CORS_ORIGINS = [
    "http://localhost:5173",
    "https://yourdomain.com",
    "https://www.yourdomain.com"
]
```

**Ollama Not Responding**
```bash
# Check Ollama status
curl http://localhost:11434/api/tags

# Restart Ollama
systemctl restart ollama  # Linux
# or restart Ollama app on Windows/Mac
```

**High Memory Usage**
```bash
# Limit container resources
docker run -m 512m --cpus=1 sme-finance-backend
```

---

## 📈 Scaling Strategies

### Horizontal Scaling
- Use load balancer (AWS ALB, Nginx)
- Deploy multiple backend instances
- Use Redis for session management
- Implement caching (Redis/Memcached)

### Database Scaling
- Read replicas for analytics
- Connection pooling (pgBouncer)
- Partitioning large tables
- Regular vacuum and analyze

### Frontend Optimization
- CDN for static assets
- Image optimization
- Code splitting
- Lazy loading

---

## 🎯 Performance Targets

| Metric | Target | Monitoring |
|--------|--------|------------|
| API Response Time | < 200ms | New Relic |
| Page Load Time | < 2s | Lighthouse |
| Database Queries | < 50ms | pg_stat_statements |
| Uptime | 99.9% | UptimeRobot |
| Error Rate | < 0.1% | Sentry |

---

## 📞 Support

### Production Issues
1. Check application logs
2. Verify database connectivity
3. Check external service status (Ollama)
4. Review recent deployments
5. Contact DevOps team

### Rollback Procedure
```bash
# Docker
docker-compose down
git checkout <previous-commit>
docker-compose up -d

# Heroku
heroku releases
heroku rollback v<version-number>
```

---

**Ready for Production! 🚀**

*Last Updated: February 2026*
