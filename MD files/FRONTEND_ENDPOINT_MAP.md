# Frontend Endpoint Map

**Complete API Reference for Frontend Integration**

---

## Endpoint Table

| Feature | Method | Path | Auth | Roles | Query Params | Body Schema | Response Shape | Required Headers | Error Cases |
|---------|--------|------|------|-------|--------------|-------------|----------------|------------------|-------------|
| **Health** | GET | `/api/health` | none | - | - | - | `{ service: 'ok', db: 'ok'\|'down' }` | - | - |
| **Auth: Signup** | POST | `/api/auth/signup` | none | - | - | `SignupDto` | `{ token, user, passwordAdvice }` | - | 400: Email already registered |
| **Auth: Login** | POST | `/api/auth/login` | none | - | - | `LoginDto` | `{ token, user }` | - | 401: Invalid credentials |
| **Auth: Request Reset** | POST | `/api/auth/request-password-reset` | none | - | - | `{ email }` | `{ ok: true }` | - | - |
| **Auth: Reset Password** | POST | `/api/auth/reset-password` | none | - | - | `ResetPasswordDto` | `{ ok: true }` | - | 400: Invalid/expired OTP |
| **Products: List** | GET | `/api/products` | none | - | `page?, pageSize?, investment_type?, risk_level?, min_yield?, max_yield?, sortBy?, sortDir?` | - | `{ items, total, page, pageSize }` | - | - |
| **Products: Recommend** | GET | `/api/products/recommend` | JWT | user | - | - | `Product[]` (sorted by risk match) | `Authorization` | 401: Unauthorized |
| **Products: Create** | POST | `/api/products` | JWT | admin | - | `CreateProductDto` | `Product` | `Authorization` | 403: Forbidden (non-admin) |
| **Products: Update** | PATCH | `/api/products/:id` | JWT | admin | - | `UpdateProductDto` | `Product` | `Authorization` | 403: Forbidden, 404: Not found |
| **Products: Delete** | DELETE | `/api/products/:id` | JWT | admin | - | - | `{ ok: true }` | `Authorization` | 403: Forbidden |
| **Investments: Create** | POST | `/api/investments` | JWT | user | - | `InvestDto` | `Investment` | `Authorization`, `Idempotency-Key` | 400: Missing key, 404: Product not found, 400: Below/Above min/max, 400: Insufficient balance |
| **Investments: Portfolio** | GET | `/api/investments/portfolio` | JWT | user | - | - | `{ totalInvested, totalExpectedReturn, items, insights }` | `Authorization` | 401: Unauthorized |
| **Logs: List** | GET | `/api/logs` | JWT | user | `userId?, email?, page?, pageSize?` | - | `{ items, total, page, pageSize }` | `Authorization` | 401: Unauthorized |
| **Logs: Summary** | GET | `/api/logs/summary` | JWT | user | `userId?, email?` | - | `{ totalErrors, note }` | `Authorization` | 401: Unauthorized |
| **Profile: Get Me** | GET | `/api/profile/me` | JWT | user | - | - | `User` | `Authorization` | 401: Unauthorized |
| **Profile: Update Risk** | PATCH | `/api/profile/risk` | JWT | user | - | `{ risk_appetite }` | `User` | `Authorization` | 401: Unauthorized, 400: Invalid enum |
| **Wallet: Get Balance** | GET | `/api/wallet` | JWT | user | - | - | `{ id, user_id, balance }` | `Authorization` | 401: Unauthorized |
| **Wallet: Topup** | POST | `/api/wallet/topup` | JWT | user | - | `{ amount }` | `Wallet` | `Authorization`, `Idempotency-Key` | 400: Missing key, 400: Invalid amount |

---

## Detailed Request/Response Examples

### 1. Health Check

**Request:**
```http
GET /api/health
```

**Response (200):**
```json
{
  "service": "ok",
  "db": "ok"
}
```

**Response (200 - DB Down):**
```json
{
  "service": "ok",
  "db": "down"
}
```

---

### 2. Auth: Signup

**Request:**
```http
POST /api/auth/signup
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "password": "StrongP@ssw0rd",
  "risk_appetite": "moderate"
}
```

**Fields:**
- `first_name` (required, string)
- `last_name` (optional, string)
- `email` (required, email)
- `password` (required, min 8 chars)
- `risk_appetite` (optional, enum: `low`|`moderate`|`high`, default: `moderate`)

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "john@example.com",
    "first_name": "John",
    "roles": ["user"]
  },
  "passwordAdvice": [
    "Use 12+ chars with symbols, numbers & mixed case."
  ]
}
```

**Error (400):**
```json
{
  "statusCode": 400,
  "message": "Email already registered",
  "error": "Bad Request"
}
```

---

### 3. Auth: Login

**Request:**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "StrongP@ssw0rd"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "john@example.com",
    "first_name": "John",
    "roles": ["user"]
  }
}
```

**Error (401):**
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

**Error (429 - Rate Limited):**
```json
{
  "statusCode": 429,
  "message": "Too many requests, try later."
}
```

---

### 4. Auth: Request Password Reset

**Request:**
```http
POST /api/auth/request-password-reset
Content-Type: application/json

{
  "email": "john@example.com"
}
```

**Response (200):**
```json
{
  "ok": true
}
```

**Note:** Always returns success (no user enumeration). OTP sent via email if user exists.

---

### 5. Auth: Reset Password

**Request:**
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "email": "john@example.com",
  "otp": "123456",
  "newPassword": "NewStrongP@ssw0rd"
}
```

**Response (200):**
```json
{
  "ok": true
}
```

**Error (400):**
```json
{
  "statusCode": 400,
  "message": "Invalid or expired OTP",
  "error": "Bad Request"
}
```

---

### 6. Products: List (with filters)

**Request:**
```http
GET /api/products?page=1&pageSize=10&investment_type=bond&risk_level=low&min_yield=5&max_yield=10&sortBy=annual_yield&sortDir=desc
```

**Query Parameters:**
- `page` (optional, int, default: 1)
- `pageSize` (optional, int, default: 10, max: 100)
- `investment_type` (optional, enum: `bond`|`fd`|`mf`|`etf`|`other`)
- `risk_level` (optional, enum: `low`|`moderate`|`high`)
- `min_yield` (optional, number)
- `max_yield` (optional, number)
- `sortBy` (optional, string, e.g., `annual_yield`, `created_at`)
- `sortDir` (optional, enum: `asc`|`desc`)

**Response (200):**
```json
{
  "items": [
    {
      "id": "prod-uuid-1",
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

**Note:** All decimal fields (`annual_yield`, `min_investment`, `max_investment`) are **strings**.

---

### 7. Products: Recommend

**Request:**
```http
GET /api/products/recommend
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200):**
```json
[
  {
    "id": "prod-uuid-1",
    "name": "Moderate Risk MF",
    "investment_type": "mf",
    "risk_level": "moderate",
    "annual_yield": "12.50",
    "rank": 0
  },
  {
    "id": "prod-uuid-2",
    "name": "Low Risk Bond",
    "risk_level": "low",
    "annual_yield": "7.00",
    "rank": 1
  }
]
```

**Note:** Products sorted by risk match (user's `risk_appetite`), then by highest yield.

---

### 8. Products: Create (Admin Only)

**Request:**
```http
POST /api/products
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "name": "New Bond Fund",
  "investment_type": "bond",
  "tenure_months": 24,
  "annual_yield": 8.5,
  "risk_level": "low",
  "min_investment": 5000,
  "max_investment": 500000,
  "description": "Optional description (AI-generated if omitted)"
}
```

**Response (201):**
```json
{
  "id": "new-prod-uuid",
  "name": "New Bond Fund",
  "investment_type": "bond",
  "tenure_months": 24,
  "annual_yield": "8.50",
  "risk_level": "low",
  "min_investment": "5000.00",
  "max_investment": "500000.00",
  "description": "New Bond Fund is a low-risk BOND with 24-month tenure targeting ~8.5% p.a. returns.",
  "created_at": "2025-10-21T12:00:00.000Z",
  "updated_at": "2025-10-21T12:00:00.000Z"
}
```

**Error (403):**
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

---

### 9. Products: Update (Admin Only)

**Request:**
```http
PATCH /api/products/prod-uuid-1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "annual_yield": 9.0,
  "description": "Updated description"
}
```

**Response (200):**
```json
{
  "id": "prod-uuid-1",
  "name": "Government Bond 2025",
  "annual_yield": "9.00",
  "description": "Updated description",
  ...
}
```

**Error (404):**
```json
{
  "statusCode": 404,
  "message": "product not found",
  "error": "Not Found"
}
```

---

### 10. Products: Delete (Admin Only)

**Request:**
```http
DELETE /api/products/prod-uuid-1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200):**
```json
{
  "ok": true
}
```

---

### 11. Investments: Create

**Request:**
```http
POST /api/investments
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440001
Content-Type: application/json

{
  "product_id": "prod-uuid-1",
  "amount": 10000
}
```

**Response (200):**
```json
{
  "id": "inv-uuid-1",
  "user_id": "user-uuid",
  "product_id": "prod-uuid-1",
  "amount": "10000.00",
  "expected_return": "750.00",
  "maturity_date": "2026-10-21T12:00:00.000Z",
  "status": "active",
  "invested_at": "2025-10-21T12:00:00.000Z"
}
```

**Error (400 - Missing Header):**
```json
{
  "statusCode": 400,
  "message": "Missing Idempotency-Key header",
  "error": "Bad Request"
}
```

**Error (404):**
```json
{
  "statusCode": 404,
  "message": "Product not found",
  "error": "Not Found"
}
```

**Error (400 - Below Min):**
```json
{
  "statusCode": 400,
  "message": "Below min investment",
  "error": "Bad Request"
}
```

**Error (400 - Above Max):**
```json
{
  "statusCode": 400,
  "message": "Above max investment",
  "error": "Bad Request"
}
```

**Error (400 - Insufficient Balance):**
```json
{
  "statusCode": 400,
  "message": "Insufficient balance",
  "error": "Bad Request"
}
```

---

### 12. Investments: Portfolio

**Request:**
```http
GET /api/investments/portfolio
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200):**
```json
{
  "totalInvested": 25000.00,
  "totalExpectedReturn": 3500.50,
  "items": [
    {
      "id": "inv-uuid-1",
      "user_id": "user-uuid",
      "product_id": "prod-uuid-1",
      "amount": "10000.00",
      "invested_at": "2025-10-21T12:00:00.000Z",
      "status": "active",
      "expected_return": "750.00",
      "maturity_date": "2026-10-21T12:00:00.000Z",
      "product": {
        "id": "prod-uuid-1",
        "name": "Government Bond 2025",
        "investment_type": "bond",
        "tenure_months": 12,
        "annual_yield": "7.50",
        "risk_level": "low",
        "min_investment": "1000.00",
        "max_investment": "100000.00",
        "description": "...",
        "created_at": "2025-01-15T10:00:00.000Z",
        "updated_at": "2025-01-15T10:00:00.000Z"
      }
    }
  ],
  "insights": {
    "totalInvested": 25000,
    "riskSplit": {
      "low": 15000,
      "moderate": 10000
    },
    "note": "Consider diversifying towards low/moderate risk if skewed."
  }
}
```

---

### 13. Logs: List

**Request:**
```http
GET /api/logs?userId=user-uuid&email=john@example.com&page=1&pageSize=20
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Query Parameters:**
- `userId` (optional, string)
- `email` (optional, string)
- `page` (optional, int, default: 1)
- `pageSize` (optional, int, default: 20)

**Response (200):**
```json
{
  "items": [
    {
      "id": 123,
      "user_id": "user-uuid",
      "email": "john@example.com",
      "endpoint": "/api/investments",
      "http_method": "POST",
      "status_code": 200,
      "error_message": null,
      "created_at": "2025-10-21T12:00:00.000Z"
    },
    {
      "id": 124,
      "user_id": "user-uuid",
      "email": "john@example.com",
      "endpoint": "/api/products",
      "http_method": "GET",
      "status_code": 400,
      "error_message": "Insufficient balance",
      "created_at": "2025-10-21T11:55:00.000Z"
    }
  ],
  "total": 45,
  "page": 1,
  "pageSize": 20
}
```

---

### 14. Logs: Summary (AI)

**Request:**
```http
GET /api/logs/summary?userId=user-uuid&email=john@example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200):**
```json
{
  "totalErrors": 3,
  "note": "found 3 errors"
}
```

**Response (200 - No Errors):**
```json
{
  "totalErrors": 0,
  "note": "no errors found"
}
```

---

### 15. Profile: Get Me

**Request:**
```http
GET /api/profile/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200):**
```json
{
  "id": "user-uuid",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "risk_appetite": "moderate",
  "created_at": "2025-01-10T08:00:00.000Z",
  "updated_at": "2025-10-21T12:00:00.000Z"
}
```

---

### 16. Profile: Update Risk Appetite

**Request:**
```http
PATCH /api/profile/risk
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "risk_appetite": "high"
}
```

**Response (200):**
```json
{
  "id": "user-uuid",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "risk_appetite": "high",
  "created_at": "2025-01-10T08:00:00.000Z",
  "updated_at": "2025-10-21T12:05:00.000Z"
}
```

**Error (400):**
```json
{
  "statusCode": 400,
  "message": "risk_appetite must be one of the following values: low, moderate, high",
  "error": "Bad Request"
}
```

---

### 17. Wallet: Get Balance

**Request:**
```http
GET /api/wallet
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200):**
```json
{
  "id": "wallet-uuid",
  "user_id": "user-uuid",
  "balance": "15000.50"
}
```

---

### 18. Wallet: Topup

**Request:**
```http
POST /api/wallet/topup
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440002
Content-Type: application/json

{
  "amount": 5000
}
```

**Response (200):**
```json
{
  "id": "wallet-uuid",
  "user_id": "user-uuid",
  "balance": "20000.50"
}
```

**Error (400 - Missing Header):**
```json
{
  "statusCode": 400,
  "message": "Missing Idempotency-Key header",
  "error": "Bad Request"
}
```

---

## Common Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed (detailed message)",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

### 429 Too Many Requests
```json
{
  "statusCode": 429,
  "message": "Too many requests, try later."
}
```

---

## JWT Payload Structure

When decoded, the JWT contains:

```json
{
  "sub": "user-uuid",
  "email": "john@example.com",
  "roles": ["user"],
  "iat": 1729512000,
  "exp": 1729515600,
  "iss": "gripinvest",
  "aud": "gripinvest-clients"
}
```

**Fields:**
- `sub` - User ID
- `email` - User email
- `roles` - Array of roles (`["user"]` or `["admin"]`)
- `iat` - Issued at (Unix timestamp)
- `exp` - Expires at (Unix timestamp, 60 minutes from issue)
- `iss` - Issuer
- `aud` - Audience

---

## Notes

1. **All decimal fields are strings** - Parse with `parseFloat()` or Zod transform
2. **Idempotency-Key must be unique per request** - Use UUID v4
3. **x-request-id recommended** - Send UUID for request tracing
4. **Rate limiting on /api/auth/*** - 100 requests per 5 minutes
5. **JWT expires in 60 minutes** - No refresh token; handle 401 globally
6. **Admin detection** - Check `roles` array in JWT payload
7. **CORS credentials** - Backend expects `credentials: true`
