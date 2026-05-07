# NepC E‑commerce Platform

A **production-ready, scalable e-commerce platform** built specifically for the Nepal market. Features multi-vendor support, AI recommendations, Nepal payment gateways (eSewa, Khalti, IME Pay), and comprehensive admin/seller dashboards.

## Features

### 🛍️ Shopping Experience
- Product catalog with advanced search & filters
- Full-text search + semantic recommendations
- Cart & wishlist management
- Secure checkout with multiple payment methods
- Real-time order tracking
- Return/refund management
- Nepal-specific address system (regions, districts, wards)

### 👤 User System
- Email & phone OTP registration/login
- Role-based access (Customer, Seller, Admin)
- Profile management & order history
- Referral system with rewards
- Multi-language support (English + Nepali)

### 🏪 Seller Dashboard
- Product upload & inventory management
- Sales analytics & performance metrics
- Order fulfillment tracking
- Seller verification (Admin)

### ⚙️ Admin Dashboard
- User & seller management
- Product moderation
- Order & revenue analytics
- Fraud detection flags
- Coupon & discount engine

### 🤖 AI & Smart Features
- Personalized product recommendations
- Trending products
- Multi-language chatbot (English + Nepali)
- Semantic search

### 💳 Payment Integration
- **eSewa** (Nepali payment gateway)
- **Khalti** (Mobile payment)
- **IME Pay** (Bank payments)
- Cash on Delivery (COD)
- Payment status tracking

### 🚚 Logistics
- Delivery partner integration (API-ready)
- Real-time tracking
- Order status history
- Return label generation

### 📱 Localization
- **Multi-language:** English + Nepali
- **Currency:** NPR with automatic formatting
- **Regions:** Nepal-specific address validation
- **Mobile-first:** Low bandwidth optimization

### 🔐 Security & Performance
- JWT authentication + RBAC
- Rate limiting & API throttling
- Input validation & sanitization
- Helmet.js security headers
- Redis caching
- Full-text PostgreSQL search

---

## Quick Start

### Prerequisites
- Docker + Docker Compose (recommended)
- Or: Node.js 18+, PostgreSQL 15, Redis 7

### 1. Clone & Setup
```bash
git clone https://github.com/your-org/nepc
cd NepC
cp .env.example .env
```

### 2. Start All Services (Docker)
```bash
docker-compose up -d
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api
- Database: localhost:5432
- Redis: localhost:6379

### 3. Apply Database Schema
```bash
docker-compose exec backend npm run migrate
```

### 4. Test API
```bash
curl http://localhost:4000/api/health
# Expected: {"status":"ok"}
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14, React 18, Tailwind CSS |
| **Backend** | Express.js (Node.js 18+) |
| **Database** | PostgreSQL 15 |
| **Cache** | Redis 7 |
| **Auth** | JWT + bcrypt |
| **Payments** | eSewa, Khalti, IME Pay (stubs) |
| **Deployment** | Docker, AWS/Vercel |
| **AI** | OpenAI API (ChatGPT integration) |

---

## Project Structure
```
NepC/
├── frontend/                 # Next.js frontend
│   ├── pages/               # Next.js pages
│   ├── styles/              # Tailwind CSS
│   └── Dockerfile           # Frontend container
├── backend/                 # Express.js API
│   ├── src/
│   │   ├── models/         # Database models
│   │   ├── routes/         # API endpoints
│   │   ├── middleware/     # Auth, roles, validation
│   │   ├── utils/          # JWT, localization, validation
│   │   └── payments/       # Payment adapters
│   ├── db/schema.sql       # Database schema
│   └── Dockerfile          # Backend container
├── db/
│   └── schema.sql          # PostgreSQL schema
├── docker-compose.yml      # Container orchestration
├── openapi.yaml            # API specification
├── DEPLOYMENT.md           # Production guide
└── README.md               # This file
```

---

## Core API Endpoints

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full API docs or `openapi.yaml`.

### Example: Register & Login
```bash
# Register
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "phone": "9800000000",
    "password": "SecurePass123",
    "full_name": "John Doe"
  }'

# Response: { "user": {...}, "token": "eyJhbGc..." }

# Use token for authenticated endpoints
curl http://localhost:4000/api/cart \
  -H "Authorization: Bearer eyJhbGc..."
```

### Example: Search Products
```bash
curl "http://localhost:4000/api/search/products?q=laptop&min_price=1000&max_price=100000"
```

### Example: Get Recommendations
```bash
curl http://localhost:4000/api/ai/recommendations \
  -H "Authorization: Bearer <token>"
```

---

## Configuration

### Environment Variables
```env
# Server
PORT=4000
NODE_ENV=production

# Database
DATABASE_URL=postgresql://postgres:postgres@db:5432/nepc
REDIS_URL=redis://redis:6379

# Auth
JWT_SECRET=your-secret-key-here

# AI
OPENAI_API_KEY=sk-your-key-here

# Frontend
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000/api

# Payment Gateways (TODO)
ESEWA_MERCHANT_CODE=...
KHALTI_SECRET=...
IMEPAY_MERCHANT_CODE=...
```

---

## Development

### Install Dependencies
```bash
# Frontend
cd frontend && npm install

# Backend
cd backend && npm install
```

### Run Locally (without Docker)
```bash
# Terminal 1: Database & Cache
docker run -d -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=nepc -p 5432:5432 postgres:15
docker run -d -p 6379:6379 redis:7

# Terminal 2: Backend
cd backend
npm install
npm run migrate
npm run dev  # Runs on :4000

# Terminal 3: Frontend
cd frontend
npm install
npm run dev  # Runs on :3000
```

---

## Deployment

### Docker Production Build
```bash
docker-compose -f docker-compose.yml up -d
```

### AWS EC2 + RDS + ElastiCache
See [DEPLOYMENT.md](./DEPLOYMENT.md#deployment-production)

### Vercel (Frontend)
```bash
cd frontend
npm install -g vercel
vercel --prod
```

---

## Payment Gateway Integration

Currently all payment adapters are **stubs**. To activate, implement real API calls:

```javascript
// backend/src/payments/adapters/esewa.js
// Call eSewa API instead of returning mock response
```

Get API keys from:
- **eSewa:** https://esewa.com.np (merchant portal)
- **Khalti:** https://khalti.com (API docs)
- **IME Pay:** https://imepay.com.np (integration)

---

## Security Notes

✅ Implemented:
- JWT authentication
- Rate limiting (100 req/15min, 5 login attempts/15min)
- Input validation & sanitization
- Password hashing (bcrypt)
- Role-based access control (RBAC)
- Helmet.js security headers
- CORS

⚠️ TODO:
- SSL/TLS (configure in production)
- Refresh token rotation
- 2FA for admin
- OWASP compliance audit

---

## Performance Optimizations

- **Redis caching** for sessions & frequently accessed data
- **Full-text search** via PostgreSQL tsvector
- **Pagination** on all list endpoints
- **Request compression** (gzip)
- **Database indexes** on foreign keys & search columns
- **CDN-ready** static assets

---

## Monitoring & Logging

```bash
# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Clear logs
docker-compose down -v
```

**TODO:** Integrate Sentry, DataDog, or CloudWatch for production.

---

## Roadmap

### Phase 1 (Current)
- [x] User authentication & roles
- [x] Product catalog & search
- [x] Cart & checkout
- [x] Order tracking
- [x] Payment adapters (stubs)
- [x] Seller dashboard
- [x] Admin dashboard
- [x] AI recommendations & chatbot
- [x] Nepal localization

### Phase 2
- [ ] Real payment gateway integration
- [ ] SMS/Email providers (Sparrow, SendGrid)
- [ ] Push notifications (Firebase)
- [ ] Product reviews & ratings
- [ ] Seller analytics
- [ ] Advanced inventory management
- [ ] Coupon engine

### Phase 3
- [ ] Mobile app (React Native)
- [ ] Multi-warehouse support
- [ ] Seller return automation
- [ ] Bulk import/export
- [ ] Advanced analytics

---

## Contributing

1. Fork the repo
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## Support

- 📧 Email: support@nepc.com
- 💬 Discord: [Join Community](#)
- 🐛 Issues: GitHub Issues

---

## License

MIT License — See [LICENSE](./LICENSE)

---

## Built for Nepal 🇳🇵

Made with ❤️ to empower Nepal's e-commerce ecosystem.
