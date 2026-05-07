# NepC API Reference

## Authentication

All endpoints requiring auth use Bearer tokens:
```
Authorization: Bearer <JWT_TOKEN>
```

### Register
**POST** `/api/auth/register`
```json
{
  "email": "user@example.com",
  "phone": "9800000000",
  "password": "SecurePass123",
  "full_name": "John Doe"
}
```
Response: `201 Created`
```json
{
  "user": { "id": "...", "email": "...", "phone": "..." },
  "token": "eyJhbGc..."
}
```

### Login
**POST** `/api/auth/login`
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```
Response: `200 OK` (same as register)

---

## Products

### List Products
**GET** `/api/products?q=laptop&category_id=1&min_price=10000&max_price=100000&sort=price_asc`

Response: `200 OK`
```json
{
  "items": [
    {
      "id": "...",
      "title": "Laptop XYZ",
      "price": 50000,
      "currency": "NPR",
      "description": "...",
      "stock": 5
    }
  ]
}
```

### Get Product
**GET** `/api/products/:id`

Response: `200 OK` (product object)

### Create Product (Seller)
**POST** `/api/products` (requires auth + Seller role)
```json
{
  "seller_id": "...",
  "category_id": 1,
  "title": "Product Name",
  "description": "Description",
  "price": 10000,
  "stock": 5
}
```

---

## Cart

### Get Cart
**GET** `/api/cart` (requires auth)

Response: `200 OK`
```json
{
  "cart": { "id": "...", "user_id": "..." },
  "items": [
    {
      "id": 1,
      "product_id": "...",
      "quantity": 2,
      "title": "Laptop XYZ",
      "price": 50000
    }
  ]
}
```

### Add to Cart
**POST** `/api/cart/add` (requires auth)
```json
{
  "product_id": "...",
  "quantity": 1
}
```

### Remove from Cart
**DELETE** `/api/cart/item/:id` (requires auth)

### Checkout
**POST** `/api/cart/checkout` (requires auth)
```json
{
  "payment_method": "COD"
}
```
Response: `201 Created`
```json
{
  "order_id": "...",
  "total": 100000,
  "currency": "NPR",
  "status": "created"
}
```

---

## Orders

### List Orders
**GET** `/api/orders` (requires auth)

Response: `200 OK`
```json
{
  "orders": [
    {
      "id": "...",
      "total": 100000,
      "status": "created",
      "payment_status": "pending",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

## Payments

### Initiate Payment
**POST** `/api/payments/initiate` (requires auth)
```json
{
  "order_id": "...",
  "provider": "khalti"
}
```
Response: `200 OK`
```json
{
  "payment": {
    "provider": "khalti",
    "provider_txn_id": "khalti_...",
    "payment_url": "https://khalti.com/pay/..."
  }
}
```

### Payment Status
**GET** `/api/payments/status/:order_id` (requires auth)

Response: `200 OK`
```json
{
  "payment_status": "pending",
  "payment_provider_txn": "khalti_..."
}
```

### Webhook (Provider Callback)
**POST** `/api/payments/webhook/:provider`
```json
{
  "provider_txn_id": "khalti_...",
  "order_id": "..."
}
```

---

## Tracking & Returns

### Get Tracking
**GET** `/api/tracking/:order_id`

Response: `200 OK`
```json
{
  "id": "...",
  "order_id": "...",
  "delivery_partner": "FedEx",
  "tracking_number": "ABC123",
  "status": "in_transit",
  "scheduled_date": "2024-01-05T00:00:00Z"
}
```

### Initiate Return
**POST** `/api/returns` (requires auth)
```json
{
  "order_id": "...",
  "reason": "Defective product"
}
```
Response: `201 Created`

### List Returns
**GET** `/api/returns` (requires auth)

### Approve Return (Admin)
**POST** `/api/returns/:id/approve` (requires Admin role)

---

## Sellers

### Onboard as Seller
**POST** `/api/sellers/onboard` (requires auth)
```json
{
  "shop_name": "My Shop"
}
```
Response: `201 Created`

### Seller Profile
**GET** `/api/sellers/profile` (requires Seller role)

Response: `200 OK`
```json
{
  "seller": {
    "id": "...",
    "user_id": "...",
    "shop_name": "My Shop",
    "verified": false
  },
  "stats": {
    "products": 5,
    "total_sales": 500000
  }
}
```

### List Seller's Products
**GET** `/api/sellers/products` (requires Seller role)

### Upload Product
**POST** `/api/sellers/products` (requires Seller role)
(Same as POST /api/products)

---

## Admin

### List Users
**GET** `/api/admin/users` (requires Admin role)

### Set User Role
**POST** `/api/admin/users/:id/role` (requires Admin role)
```json
{
  "role": "Seller"
}
```

### List Sellers
**GET** `/api/admin/sellers` (requires Admin role)

### Verify Seller
**POST** `/api/admin/sellers/:id/verify` (requires Admin role)
```json
{
  "verified": true
}
```

### Dashboard Stats
**GET** `/api/admin/stats` (requires Admin role)

Response: `200 OK`
```json
{
  "stats": {
    "users": 100,
    "sellers": 10,
    "orders": 500,
    "revenue": 50000000
  }
}
```

---

## AI & Search

### Get Recommendations
**GET** `/api/ai/recommendations?limit=10` (requires auth)

### Trending Products
**GET** `/api/ai/trending?limit=10`

### Chatbot
**POST** `/api/ai/chat`
```json
{
  "message": "What products do you have?",
  "language": "en"
}
```
Response: `200 OK`
```json
{
  "role": "assistant",
  "content": "I can help you with products, orders, etc."
}
```

### Search Products
**GET** `/api/search/products?q=laptop&min_price=10000&max_price=100000`

### Related Products
**GET** `/api/search/related/:product_id?limit=5`

---

## Addresses

### Get Nepal Regions
**GET** `/api/addresses/regions`

Response: `200 OK`
```json
{
  "regions": ["Central", "Eastern", "Western", ...],
  "districts": {
    "Central": ["Kathmandu", "Bhaktapur", ...],
    ...
  }
}
```

### List Addresses
**GET** `/api/addresses` (requires auth)

### Create Address
**POST** `/api/addresses` (requires auth)
```json
{
  "region": "Central",
  "district": "Kathmandu",
  "municipality": "Kathmandu Metropolitan City",
  "ward": "1",
  "street": "Main Street"
}
```

### Update Address
**PUT** `/api/addresses/:id` (requires auth)

### Delete Address
**DELETE** `/api/addresses/:id` (requires auth)

---

## Error Responses

All errors follow this format:
```json
{
  "error": "error_message"
}
```

Common HTTP codes:
- `400` — Bad Request (validation error)
- `401` — Unauthorized (missing/invalid token)
- `403` — Forbidden (insufficient permissions)
- `404` — Not Found
- `409` — Conflict (duplicate email/phone)
- `429` — Too Many Requests (rate limit)
- `500` — Internal Server Error

---

## Rate Limits

- General API: **100 requests per 15 minutes**
- Auth (login/register): **5 requests per 15 minutes**

Response header: `X-RateLimit-Remaining`

---

## Request/Response Format

All requests/responses use JSON with `Content-Type: application/json`

**Max payload size:** 10KB

---

**Last Updated:** 2024-01-01  
**API Version:** 0.1.0
