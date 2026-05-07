# Deployment Checklist

## Pre-Deployment (Development Complete)

### Code Quality
- [ ] All tests passing (`npm test`)
- [ ] Linting passing (`npm run lint`)
- [ ] No security vulnerabilities (`npm audit`)
- [ ] Code review completed
- [ ] All environment variables documented in `.env.example`

### Backend Configuration
- [ ] Database schema finalized
- [ ] Payment gateways tested in sandbox
- [ ] SMS/Email providers tested
- [ ] Rate limiting configured appropriately
- [ ] Logging properly configured
- [ ] CORS settings configured for frontend domain

### Frontend Configuration
- [ ] API base URL points to correct backend
- [ ] All pages tested in production build
- [ ] Mobile responsive verified
- [ ] Images optimized
- [ ] Error boundaries implemented
- [ ] Loading states implemented

### Security
- [ ] JWT secrets changed from defaults
- [ ] Database password strong (16+ chars, mixed)
- [ ] API keys for external services secured
- [ ] HTTPS enabled
- [ ] CORS properly configured
- [ ] SQL injection protection verified
- [ ] XSS protection enabled

### Documentation
- [ ] README.md updated with latest features
- [ ] API documentation complete
- [ ] Deployment guide reviewed
- [ ] Architecture documented
- [ ] Environment variables documented
- [ ] Database schema documented

---

## Local Testing (Before Cloud Deployment)

```bash
# 1. Clean previous builds
docker-compose down -v

# 2. Build images
docker-compose build

# 3. Start services
docker-compose up -d

# 4. Wait for health checks to pass
docker-compose ps

# 5. Test database connection
curl http://localhost:4000/api/health

# 6. Test registration
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "phone": "9800000000",
    "password": "TestPass123",
    "full_name": "Test User"
  }'

# 7. Test login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'

# 8. Test frontend
open http://localhost:3000

# 9. Check logs
docker-compose logs -f backend
docker-compose logs -f frontend

# 10. Cleanup
docker-compose down
```

---

## AWS Deployment Checklist

### Infrastructure Setup (Terraform or Manual)

- [ ] AWS account created and configured
- [ ] AWS CLI configured locally
- [ ] VPC created with subnets
- [ ] Security groups created
- [ ] RDS PostgreSQL instance running
  - [ ] Database created: `nepc`
  - [ ] User created with strong password
  - [ ] Multi-AZ enabled
  - [ ] Automated backups enabled (7 days)
  - [ ] Backup window set (2-4 AM)
- [ ] ElastiCache Redis cluster running
  - [ ] Cluster mode disabled
  - [ ] Automatic failover enabled
  - [ ] Parameter group configured
- [ ] Application Load Balancer (ALB) created
  - [ ] Health checks configured
  - [ ] Target groups set up
  - [ ] Listener on 80 and 443 (with SSL)
- [ ] ECS Cluster created
  - [ ] Task definition registered
  - [ ] Service running with 2+ tasks
  - [ ] Auto-scaling configured
- [ ] CloudWatch Logs configured
  - [ ] Log groups created
  - [ ] Retention set to 30 days

### Application Deployment

- [ ] Docker images built and pushed to ECR
- [ ] Environment variables set in ECS task definition
  - [ ] DATABASE_URL
  - [ ] REDIS_URL
  - [ ] JWT_SECRET
  - [ ] Payment API keys
  - [ ] NODE_ENV=production
- [ ] Database migrations run
- [ ] ECS service deployed
- [ ] Health checks passing
- [ ] All 3 services running (frontend, backend, database)

### Domain & SSL

- [ ] Domain registered
- [ ] Route 53 DNS configured (optional, or use registrar DNS)
  - [ ] A record pointing to ALB
  - [ ] TXT record for DNS verification (if using Route 53)
- [ ] SSL certificate created (ACM)
  - [ ] Certificate requested and approved
  - [ ] Added to ALB listener (443)
- [ ] Redirect HTTP → HTTPS configured
- [ ] Domain accessibility verified

### Monitoring & Alerts

- [ ] CloudWatch dashboard created
  - [ ] CPU utilization
  - [ ] Memory utilization
  - [ ] Request count
  - [ ] Error rate
- [ ] Alarms configured
  - [ ] High CPU (>80%)
  - [ ] High memory (>80%)
  - [ ] High error rate (>5%)
  - [ ] Unhealthy targets
  - [ ] RDS CPU high
- [ ] SNS topics created for alerts
- [ ] Email notifications enabled

### Backup & Recovery

- [ ] Database automated backup enabled
- [ ] Backup retention set to 7+ days
- [ ] Test restore procedure
- [ ] S3 bucket for manual backups created
- [ ] Backup policy documented

### Security Hardening

- [ ] WAF rules configured (optional, but recommended)
- [ ] Security groups locked down to required ports only
- [ ] VPC Flow Logs enabled
- [ ] CloudTrail enabled for API audit
- [ ] Secrets Manager configured for sensitive data
- [ ] RDS encryption enabled (at rest)
- [ ] Transport encryption enabled (in transit)
- [ ] Security groups tested

### Performance & Optimization

- [ ] CloudFront distribution created for static assets
- [ ] Frontend assets cached (Vercel or S3+CloudFront)
- [ ] Database read replicas considered
- [ ] Redis cluster configured for optimal performance
- [ ] Auto-scaling policies tested
- [ ] Load testing performed

### Testing in Production

- [ ] Smoke tests run
  - [ ] Homepage loads
  - [ ] Registration works
  - [ ] Login works
  - [ ] Products display
  - [ ] Cart functions
  - [ ] Checkout works with sandbox payment
  - [ ] Admin dashboard accessible
  - [ ] Seller dashboard accessible
- [ ] Performance baseline established
- [ ] Error rate verified (should be < 1%)
- [ ] Response time verified (< 200ms p95)

### Post-Deployment

- [ ] Monitoring running and alerting working
- [ ] Log aggregation and search configured
- [ ] Team notified of launch
- [ ] User documentation updated
- [ ] Support team trained
- [ ] Incident response plan in place
- [ ] Rollback procedure documented and tested

---

## Vercel Frontend Deployment Checklist

- [ ] GitHub repository connected to Vercel
- [ ] Environment variables set
  - [ ] NEXT_PUBLIC_API_BASE_URL (production API)
- [ ] Build command verified: `npm run build`
- [ ] Start command verified: `npm start`
- [ ] Preview deployments working
- [ ] Production deployment tested
- [ ] Custom domain configured
- [ ] SSL certificate auto-renewed (Vercel handles)
- [ ] Analytics enabled

---

## Payment Gateway Integration Checklist

### Khalti
- [ ] Account created on khalti.com
- [ ] Sandbox credentials obtained
- [ ] Test transactions completed
- [ ] Production credentials obtained (before launch)
- [ ] Webhook URL configured
- [ ] Settlement account linked

### eSewa
- [ ] Merchant account created
- [ ] Merchant code obtained
- [ ] Test credentials configured
- [ ] Test transactions completed
- [ ] Production migration planned
- [ ] Checksum generation implemented

### IME Pay
- [ ] Merchant account created
- [ ] API credentials obtained
- [ ] Test environment verified
- [ ] Production credentials obtained
- [ ] Webhook handling tested
- [ ] Settlement configured

---

## Ongoing Maintenance

### Weekly
- [ ] Check error rates in CloudWatch
- [ ] Review performance metrics
- [ ] Check disk space (RDS, application logs)

### Monthly
- [ ] Update dependencies for security patches
- [ ] Review and optimize database queries
- [ ] Check backup integrity
- [ ] Review AWS costs
- [ ] Update documentation if needed

### Quarterly
- [ ] Load testing to verify auto-scaling
- [ ] Disaster recovery drill
- [ ] Security audit
- [ ] Performance profiling

### Annually
- [ ] Update SSL certificates
- [ ] Review and update security policies
- [ ] Archive old logs
- [ ] Plan capacity for growth

---

## Rollback Procedure

### If deployment fails:

```bash
# Option 1: Terraform rollback
cd aws-deploy
terraform plan -destroy
terraform destroy

# Option 2: Manual rollback
# 1. Stop ECS service
aws ecs update-service --cluster nepc-cluster --service nepc-service --desired-count 0

# 2. Restore database from backup
aws rds restore-db-instance-from-db-snapshot \
  --db-instance-identifier nepc-db-rollback \
  --db-snapshot-identifier nepc-backup-<timestamp>

# 3. Update Route 53 to point to previous ALB (if available)

# 4. Verify previous version is working

# 5. Document what went wrong
```

---

## Success Metrics

- [ ] 99.9% uptime maintained
- [ ] Average response time < 200ms
- [ ] Error rate < 0.5%
- [ ] Page load time < 2s
- [ ] All features working correctly
- [ ] Payment processing successful
- [ ] User registrations increasing
- [ ] Customer satisfaction > 4.5/5

---

**Last Updated:** May 2024  
**Deployment Version:** 1.0.0
