# NepC E-commerce Platform — Deployment & Setup Guide

## Overview
Full-stack e-commerce platform built for Nepal market. Scalable, multi-vendor, with AI recommendations and Nepal payment integrations.

**Tech Stack:**
- Frontend: Next.js 14 + Tailwind CSS
- Backend: Express.js (Node.js 18+)
- Database: PostgreSQL 15
- Cache: Redis 7
- Deployment: Docker + Docker Compose + AWS/Vercel

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- Docker + Docker Compose
- Git

### 1. Clone & Setup
```bash
git clone <repo>
cd NepC
cp .env.example .env
```

### 2. Start Services
```bash
# Start PostgreSQL + Redis + backend + frontend
docker-compose up -d

# Or locally without Docker:
# In one terminal:
docker run -d -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=nepc -p 5432:5432 postgres:15
docker run -d -p 6379:6379 redis:7

# In another:
cd backend
npm install
npm run migrate  # Apply DB schema
npm run dev

# In a third:
cd frontend
npm install
npm run dev
```

### 3. Access
- Frontend: http://localhost:3000
- Backend: http://localhost:4000/api/health
- OpenAPI Spec: `/openapi.yaml`

---

## API Documentation

### Authentication
All routes requiring auth expect:
```
Authorization: Bearer <JWT_TOKEN>
```

Roles: `Customer`, `Seller`, `Admin`

### Core Endpoints

#### Auth
- `POST /api/auth/register` — Register user (email or phone)
- `POST /api/auth/login` — Login
- `POST /api/auth/otp/request` — Request OTP (stub)
- `POST /api/auth/otp/verify` — Verify OTP (stub)

#### Products
- `GET /api/products` — List products (filters: q, category_id, min_price, max_price, sort)
- `GET /api/products/:id` — Get product
- `POST /api/products` — Create product (auth + seller role)

#### Cart & Checkout
- `GET /api/cart` — Get user's cart
- `POST /api/cart/add` — Add item to cart
- `DELETE /api/cart/item/:id` — Remove item
- `POST /api/cart/checkout` — Create order

#### Orders & Tracking
- `GET /api/orders` — List user's orders
- `GET /api/tracking/:order_id` — Get tracking info
- `POST /api/tracking/:order_id/assign` — Assign delivery partner (Admin)
- `PATCH /api/tracking/:order_id/status` — Update delivery status (Admin)

#### Returns
- `POST /api/returns` — Initiate return
- `GET /api/returns` — List user's returns
- `POST /api/returns/:id/approve` — Approve return (Admin)
- `POST /api/returns/:id/reject` — Reject return (Admin)

#### Payments
- `POST /api/payments/initiate` — Initiate payment (eSewa/Khalti/IME Pay)
- `POST /api/payments/webhook/:provider` — Provider callback
- `GET /api/payments/status/:order_id` — Check payment status

#### AI & Search
- `GET /api/ai/recommendations` — Personalized products
- `GET /api/ai/trending` — Trending products
- `POST /api/ai/chat` — Multi-language chatbot (en/ne)
- `GET /api/search/products?q=...` — Full-text search
- `GET /api/search/related/:product_id` — Related products

#### Addresses
- `GET /api/addresses/regions` — Nepal regions/districts
- `GET /api/addresses` — List user's addresses
- `POST /api/addresses` — Create address
- `PUT /api/addresses/:id` — Update address
- `DELETE /api/addresses/:id` — Delete address

#### Sellers
- `POST /api/sellers/onboard` — Register as seller
- `GET /api/sellers/profile` — Get seller profile (Seller role)
- `GET /api/sellers/products` — List seller's products
- `POST /api/sellers/products` — Upload product

#### Admin
- `GET /api/admin/users` — List all users (Admin role)
- `POST /api/admin/users/:id/role` — Set user role
- `GET /api/admin/sellers` — List sellers
- `POST /api/admin/sellers/:id/verify` — Verify seller
- `GET /api/admin/stats` — Dashboard stats

#### Notifications
- `GET /api/notifications/referral` — Get referral code
- `POST /api/notifications/referral/apply` — Apply referral
- `POST /api/notifications/send` — Send SMS/Email (stub)

---

## Environment Variables
See `.env.example`. Key variables:
```env
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/nepc
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
OPENAI_API_KEY=sk-...  # For AI features
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api
```

---

## Database Schema
Tables: `users`, `roles`, `sellers`, `products`, `categories`, `reviews`, `orders`, `order_items`, `carts`, `cart_items`, `addresses`, `deliveries`, `order_status_history`, `returns`, `coupons`

Run migrations:
```bash
cd backend
npm run migrate
```

---

## Deployment (Production)

### AWS EC2 + RDS + ElastiCache
```bash
# 1. Provision EC2 instance (Ubuntu 20.04)
# 2. Provision RDS PostgreSQL (production settings)
# 3. Provision ElastiCache Redis
# 4. Set security groups for DB/Redis access
# 5. SSH into EC2 and:

sudo apt update && sudo apt install -y docker.io docker-compose git nodejs npm
git clone <repo>
cd NepC

# Configure .env with RDS + ElastiCache endpoints
cp .env.example .env
# Edit .env with real credentials

docker-compose up -d
```

### Vercel (Frontend Only)
```bash
cd frontend
npm install -g vercel
vercel --prod
# Set NEXT_PUBLIC_API_BASE_URL to production backend URL
```

### GitHub Pages (Frontend Only)
Use this when you want the storefront UI published from the repository. The backend must stay deployed separately because GitHub Pages only serves static files.

```bash
cd frontend
npm install
npm run build
```

GitHub Actions workflow:
- [\.github/workflows/deploy-github-pages.yml](./.github/workflows/deploy-github-pages.yml)

Set the following environment variable in GitHub Actions or repository secrets:
- `NEXT_PUBLIC_API_BASE_URL` pointing to your live backend API

The workflow sets the base path automatically from the repository name, so project pages like `https://username.github.io/repo-name/` work correctly.

### GitHub Actions CI/CD
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: docker/setup-buildx-action@v2
      - name: Build & Push
        run: docker-compose build && docker-compose push
      - name: Deploy
        run: ssh user@server "cd /app && docker-compose pull && docker-compose up -d"
```

---

## Payment Gateway Integration

### eSewa (Stub Ready)
```javascript
// backend/src/payments/adapters/esewa.js
// TODO: Replace stubs with real eSewa API calls
// Endpoint: https://esewa.com.np/api/
```

### Khalti
```javascript
// backend/src/payments/adapters/khalti.js
// TODO: Replace stubs
// Endpoint: https://khalti.com/api/
```

### IME Pay
```javascript
// backend/src/payments/adapters/imepay.js
// TODO: Replace stubs
// Endpoint: https://imepay.com.np/api/
```

Get API keys from providers and set in `.env`:
```env
ESEWA_MERCHANT_CODE=...
KHALTI_SECRET=...
IMEPAY_MERCHANT_CODE=...
```

---

## Performance & Scaling

### Caching
- Redis for session/cart caching
- Database query caching via ORM
- CDN (CloudFront) for static assets

### Rate Limiting
- 100 requests/15min per IP (general)
- 5 login attempts/15min (auth)

### Database
- Indexes on frequently queried columns (user_id, product_id, order_id)
- Full-text search on products.title/description

### Load Balancing
Use AWS ALB or nginx reverse proxy in front of multiple backend instances.

---

## Security Checklist
- [x] HTTPS/TLS (configure in AWS ALB or Vercel)
- [x] Rate limiting
- [x] Input validation
- [x] CORS configured
- [x] JWT authentication
- [x] Password hashing (bcrypt)
- [x] RBAC (roles)
- [x] Helmet.js security headers
- [ ] OWASP compliance audit
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection (sanitization in frontend)

---

## Monitoring & Logging
- Request logs to stdout (docker logs)
- Error tracking: Add Sentry integration
- Performance: Monitor DB/Redis via respective dashboards

```bash
# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

---

## Troubleshooting

### DB Connection Error
```bash
# Check PostgreSQL container
docker-compose logs db
# Reset DB
docker-compose down -v
docker-compose up -d
```

### Backend not starting
```bash
cd backend
npm install
npm run migrate
npm run dev
```

### Port already in use
```bash
# Find & kill process on port 4000/3000
lsof -i :4000
kill -9 <PID>
```

---

## Roadmap
- [ ] Real payment gateway integration
- [ ] SMS/Email providers (Sparrow, SendGrid)
- [ ] Product reviews & ratings API
- [ ] Seller analytics dashboard
- [ ] Advanced inventory management
- [ ] Coupon/discount engine
- [ ] Push notifications
- [ ] Mobile app (React Native)
- [ ] Multi-warehouse support
- [ ] Seller refund automation

---

## Support & Contribution
Report issues via GitHub issues. For contributions, create a pull request to `develop` branch.

---

**License:** MIT  
**Built for Nepal Market** 🇳🇵
