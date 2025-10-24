# Backend Documentation - GripInvest API

**Version:** 1.0.0  
**Framework:** NestJS 10.x  
**Database:** MySQL 8.0 with Prisma ORM  
**Authentication:** JWT (60-minute expiry)  
**Port:** 8080

---

## Overview

GripInvest backend is a RESTful API built with NestJS that provides investment portfolio management capabilities. It features JWT authentication, role-based access control, AI-powered product descriptions, and comprehensive logging.

---

## Architecture

### Tech Stack
- **Framework:** NestJS 10.x
- **Language:** TypeScript 5.x
- **Database:** MySQL 8.0
- **ORM:** Prisma 5.x
- **Authentication:** JWT (passport-jwt)
- **Validation:** class-validator, class-transformer
- **AI Integration:** OpenAI GPT-4
- **Rate Limiting:** @nestjs/throttler

### Key Features
- ✅ JWT-based authentication with httpOnly cookies
- ✅ Role-based access control (user/admin)
- ✅ Idempotency for state-changing operations
- ✅ Request tracing with x-request-id
- ✅ Comprehensive error handling
- ✅ AI-generated product descriptions
- ✅ Transaction logging
- ✅ Rate limiting on auth endpoints
- ✅ Decimal precision for financial data

---

## API Endpoints

### Authentication

#### POST /api/auth/signup
Register a new user account.

**Request:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "password": "StrongP@ssw0rd",
  "risk_appetite": "moderate"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "first_name": "John",
    "roles": ["user"]
  },
  "passwordAdvice": ["Use 12+ chars..."]
}
```

#### POST /api/auth/login
Authenticate user and receive JWT.

**Request:**
```json
{
  "email": "john@example.com",
  "password": "StrongP@ssw0rd"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "first_name": "John",
    "roles": ["user"]
  }
}
```

**Rate Limit:** 100 requests per 5 minutes

---

### Products

#### GET /api/products
List all investment products with optional filtering.

**Query Parameters:**
- `page` (default: 1)
- `pageSize` (default: 10, max: 100)
- `investment_type` (bond|fd|mf|etf|other)
- `risk_level` (low|moderate|high)
- `min_yield` (number)
- `max_yield` (number)
- `sortBy` (field name)
- `sortDir` (asc|desc)

**Response (200):**
```json
{
  "items": [
    {
      "id": "uuid",
      "name": "Government Bond 2025",
      "investment_type": "bond",
      "tenure_months": 12,
      "annual_yield": "7.50",
      "risk_level": "low",
      "min_investment": "1000.00",
      "max_investment": "100000.00",
      "description": "Safe government-backed bond...",
      "created_at": "2025-01-15T10:00:00.000Z",
      "updated_at": "2025-01-15T10:00:00.000Z"
    }
  ],
  "total": 25,
  "page": 1,
  "pageSize": 10
}
```

**Note:** All decimal fields are returned as strings.

#### GET /api/products/recommend
Get personalized product recommendations based on user's risk appetite.

**Auth:** Required (JWT)

**Response (200):**
```json
[
  {
    "id": "uuid",
    "name": "Moderate Risk MF",
    "investment_type": "mf",
    "risk_level": "moderate",
    "annual_yield": "12.50",
    "rank": 0
  }
]
```

#### POST /api/products
Create a new investment product (Admin only).

**Auth:** Required (JWT, admin role)

**Request:**
```json
{
  "name": "New Bond Fund",
  "investment_type": "bond",
  "tenure_months": 24,
  "annual_yield": 8.5,
  "risk_level": "low",
  "min_investment": 5000,
  "max_investment": 500000,
  "description": "Optional (AI-generated if omitted)"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "name": "New Bond Fund",
  "annual_yield": "8.50",
  "description": "AI-generated description...",
  ...
}
```

---

### Investments

#### POST /api/investments
Create a new investment (requires idempotency key).

**Auth:** Required (JWT)

**Headers:**
- `Authorization: Bearer <token>`
- `Idempotency-Key: <uuid>` (required)
- `x-request-id: <uuid>` (optional)

**Request:**
```json
{
  "product_id": "uuid",
  "amount": 10000
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "product_id": "uuid",
  "amount": "10000.00",
  "expected_return": "750.00",
  "maturity_date": "2026-10-21T12:00:00.000Z",
  "status": "active",
  "invested_at": "2025-10-21T12:00:00.000Z"
}
```

**Errors:**
- 400: Missing Idempotency-Key
- 404: Product not found
- 400: Below/Above min/max investment
- 400: Insufficient balance

#### GET /api/investments/portfolio
Get user's investment portfolio with insights.

**Auth:** Required (JWT)

**Response (200):**
```json
{
  "totalInvested": 25000.00,
  "totalExpectedReturn": 3500.50,
  "items": [...],
  "insights": {
    "totalInvested": 25000,
    "riskSplit": {
      "low": 15000,
      "moderate": 10000
    },
    "note": "Consider diversifying..."
  }
}
```

---

### Wallet

#### GET /api/wallet
Get user's wallet balance.

**Auth:** Required (JWT)

**Response (200):**
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "balance": "15000.50"
}
```

#### POST /api/wallet/topup
Add funds to wallet (requires idempotency key).

**Auth:** Required (JWT)

**Headers:**
- `Authorization: Bearer <token>`
- `Idempotency-Key: <uuid>` (required)

**Request:**
```json
{
  "amount": 5000
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "balance": "20000.50"
}
```

---

### Logs

#### GET /api/logs
Get transaction logs (paginated).

**Auth:** Required (JWT)

**Query Parameters:**
- `userId` (optional)
- `email` (optional)
- `page` (default: 1)
- `pageSize` (default: 20)

**Response (200):**
```json
{
  "items": [
    {
      "id": 123,
      "user_id": "uuid",
      "email": "john@example.com",
      "endpoint": "/api/investments",
      "http_method": "POST",
      "status_code": 200,
      "error_message": null,
      "created_at": "2025-10-21T12:00:00.000Z"
    }
  ],
  "total": 45,
  "page": 1,
  "pageSize": 20
}
```

#### GET /api/logs/summary
Get AI-powered log summary.

**Auth:** Required (JWT)

**Response (200):**
```json
{
  "totalErrors": 3,
  "note": "found 3 errors"
}
```

---

### Profile

#### GET /api/profile/me
Get current user profile.

**Auth:** Required (JWT)

**Response (200):**
```json
{
  "id": "uuid",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "risk_appetite": "moderate",
  "created_at": "2025-01-10T08:00:00.000Z",
  "updated_at": "2025-10-21T12:00:00.000Z"
}
```

#### PATCH /api/profile/risk
Update user's risk appetite.

**Auth:** Required (JWT)

**Request:**
```json
{
  "risk_appetite": "high"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "risk_appetite": "high",
  ...
}
```

---

## Database Schema

### User
```prisma
model User {
  id            String   @id @default(uuid())
  first_name    String
  last_name     String?
  email         String   @unique
  password_hash String
  risk_appetite RiskAppetite @default(moderate)
  roles         String[] @default(["user"])
  created_at    DateTime @default(now())
  updated_at    DateTime @updatedAt
  
  wallet        Wallet?
  investments   Investment[]
}
```

### Product
```prisma
model Product {
  id              String   @id @default(uuid())
  name            String
  investment_type InvestmentType
  tenure_months   Int
  annual_yield    Decimal  @db.Decimal(5, 2)
  risk_level      RiskLevel
  min_investment  Decimal  @db.Decimal(12, 2)
  max_investment  Decimal? @db.Decimal(12, 2)
  description     String?
  created_at      DateTime @default(now())
  updated_at      DateTime @updatedAt
  
  investments     Investment[]
}
```

### Investment
```prisma
model Investment {
  id              String   @id @default(uuid())
  user_id         String
  product_id      String
  amount          Decimal  @db.Decimal(12, 2)
  invested_at     DateTime @default(now())
  status          InvestmentStatus @default(active)
  expected_return Decimal? @db.Decimal(12, 2)
  maturity_date   DateTime?
  
  user            User     @relation(fields: [user_id], references: [id])
  product         Product  @relation(fields: [product_id], references: [id])
}
```

### Wallet
```prisma
model Wallet {
  id      String  @id @default(uuid())
  user_id String  @unique
  balance Decimal @db.Decimal(12, 2) @default(0)
  
  user    User    @relation(fields: [user_id], references: [id])
}
```

---

## Environment Variables

```bash
# Database
DATABASE_URL="mysql://root:root@localhost:3306/gripinvest"

# JWT
JWT_SECRET="your-secret-key-min-32-chars"
JWT_EXPIRES_IN="60m"

# OpenAI (for AI features)
OPENAI_API_KEY="sk-..."

# Server
PORT=8080
NODE_ENV=development
```

---

## Running the Backend

### Installation
```bash
cd backend
npm install
```

### Database Setup
```bash
# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

### Development
```bash
npm run start:dev
```

### Production
```bash
npm run build
npm run start:prod
```

### Testing
```bash
npm run test
npm run test:e2e
```

---

## Security Features

1. **JWT Authentication**
   - 60-minute token expiry
   - Secure password hashing (bcrypt)
   - Role-based access control

2. **Idempotency**
   - Required for POST /investments and POST /wallet/topup
   - Prevents duplicate transactions

3. **Rate Limiting**
   - Auth endpoints: 100 requests per 5 minutes
   - Prevents brute force attacks

4. **Request Tracing**
   - x-request-id header for debugging
   - Comprehensive logging

5. **Input Validation**
   - class-validator on all DTOs
   - SQL injection prevention via Prisma

---

## Error Handling

All errors follow consistent format:

```json
{
  "statusCode": 400,
  "message": "Detailed error message",
  "error": "Bad Request"
}
```

**Common Status Codes:**
- 200: Success
- 201: Created
- 400: Bad Request (validation error)
- 401: Unauthorized (invalid/missing JWT)
- 403: Forbidden (insufficient permissions)
- 404: Not Found
- 429: Too Many Requests (rate limited)
- 500: Internal Server Error

---

## Integration with Frontend

The backend is designed to work seamlessly with the Next.js frontend:

1. **CORS:** Configured to accept credentials
2. **Cookies:** JWT can be stored in httpOnly cookies
3. **Headers:** Expects x-request-id and Idempotency-Key
4. **Decimals:** All financial data returned as strings
5. **Pagination:** Consistent across all list endpoints

See `FRONTEND_ENDPOINT_MAP.md` for complete integration guide.

---

**Last Updated:** October 22, 2025
