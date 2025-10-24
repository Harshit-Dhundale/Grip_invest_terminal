# Backend → Frontend Audit Summary

**Date:** October 21, 2025  
**Auditor:** Comprehensive Integration Audit  
**Status:** ✅ **COMPLETE**

---

## Documents Generated

1. **`FRONTEND_ALIGNMENT_REPORT.md`** - Executive summary with discrepancies and fixes
2. **`FRONTEND_ENDPOINT_MAP.md`** - Complete API reference with request/response examples
3. **`frontend-zod-schemas.ts`** - TypeScript Zod schemas mirroring backend DTOs
4. **`proxy-routes-checklist.md`** - Next.js Route Handler implementation guide

---

## Key Findings

### ✅ What's Correct in the Frontend Plan

- Auth flow architecture (JWT in httpOnly cookie)
- TanStack Query for data fetching
- Protected routes via middleware
- Products list with filters
- Portfolio with AI insights
- Logs with filters and AI summary
- Admin role-based access control

### ⚠️ Critical Adjustments Required

#### 1. **Password Reset Endpoints**
- **Plan:** Single `/api/auth/reset` endpoint
- **Reality:** Two separate endpoints
  - `POST /api/auth/request-password-reset`
  - `POST /api/auth/reset-password`

#### 2. **Profile Endpoint Paths**
- **Plan:** `/api/users/me` and `/api/users/risk`
- **Reality:** `/api/profile/me` and `/api/profile/risk`

#### 3. **Missing Product Detail Endpoint**
- **Plan:** `GET /api/products/:id`
- **Reality:** Only list endpoint exists
- **Solution:** Filter client-side OR request backend to add endpoint

#### 4. **Wallet Management Missing**
- **Backend Has:** `GET /api/wallet` and `POST /api/wallet/topup`
- **Plan:** No wallet page
- **Action:** Add wallet balance to Dashboard and topup functionality

#### 5. **Idempotency-Key Header Required**
- **Endpoints:** `POST /api/investments`, `POST /api/wallet/topup`
- **Action:** Generate UUID and send as header

---

## Backend API Surface

**Total Endpoints:** 18

### Public (No Auth)
- `GET /api/health`
- `GET /api/products` (with filters)
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/request-password-reset`
- `POST /api/auth/reset-password`

### Protected (JWT Required)
- `GET /api/products/recommend`
- `POST /api/investments` (+ Idempotency-Key)
- `GET /api/investments/portfolio`
- `GET /api/logs`
- `GET /api/logs/summary`
- `GET /api/profile/me`
- `PATCH /api/profile/risk`
- `GET /api/wallet`
- `POST /api/wallet/topup` (+ Idempotency-Key)

### Admin Only (JWT + Role)
- `POST /api/products`
- `PATCH /api/products/:id`
- `DELETE /api/products/:id`

---

## Data Type Considerations

### Decimal Fields (Returned as Strings)
All Prisma `Decimal` fields serialize to JSON as strings:

- `balance` → `"15000.50"`
- `amount` → `"10000.00"`
- `annual_yield` → `"7.50"`
- `min_investment` → `"1000.00"`
- `max_investment` → `"100000.00"`
- `expected_return` → `"750.00"`

**Frontend Must:**
- Use `z.string()` in Zod schemas
- Parse with `parseFloat()` for calculations
- Display with `.toFixed(2)` for currency

---

## Headers Required

### All Requests
- `x-request-id` (UUID v4, recommended for tracing)

### Protected Endpoints
- `Authorization: Bearer <token>` (from cookie in Route Handler)

### Idempotent Endpoints
- `Idempotency-Key` (UUID v4, unique per request)
  - `POST /api/investments`
  - `POST /api/wallet/topup`

---

## Error Handling

### Common Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| 400 | Bad Request | Show validation errors to user |
| 401 | Unauthorized | Redirect to login, clear session |
| 403 | Forbidden | Show "Access denied" (non-admin) |
| 404 | Not Found | Show "Resource not found" |
| 429 | Too Many Requests | Show "Please try again later" |
| 500 | Internal Server Error | Show generic error, log to monitoring |

### Rate Limiting
- **Scope:** All `/api/auth/*` endpoints
- **Limit:** 100 requests per 5 minutes (configurable)
- **Response:** `429` with message "Too many requests, try later."

---

## JWT Details

### Token Lifetime
- **Duration:** 60 minutes (hardcoded)
- **No Refresh Token:** Sessions expire after 1 hour
- **Mitigation:** Handle 401 globally, redirect to login

### Payload Structure
```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "roles": ["user"] | ["admin"],
  "iat": 1729512000,
  "exp": 1729515600,
  "iss": "gripinvest",
  "aud": "gripinvest-clients"
}
```

### Admin Detection
- Admin status determined by `ADMIN_EMAILS` env var (comma-separated)
- JWT includes `roles: ["admin"]` for admin users
- Frontend must check `roles` array for UI conditionals

---

## AI Endpoints

All AI endpoints gracefully degrade when `OPENAI_API_KEY` is not set:

1. **Password Suggestions** (`/auth/signup`)
   - Returns zxcvbn feedback + generic advice
   
2. **Product Description** (`POST /products`)
   - Returns template-based description
   
3. **Product Recommendations** (`GET /products/recommend`)
   - Returns heuristic-based ranking (risk match + yield)
   
4. **Portfolio Insights** (`GET /investments/portfolio`)
   - Returns risk distribution summary
   
5. **Log Summary** (`GET /logs/summary`)
   - Returns error count with friendly note

**Frontend Should:**
- Display AI responses as-is (no quality assumptions)
- Never block UI on AI calls
- Show loading states

---

## CORS Configuration

Backend CORS settings:
```typescript
{
  origin: process.env.ALLOWED_ORIGINS || true, // Allow all in dev
  credentials: true,
  exposedHeaders: ['X-Request-Id'],
}
```

**Frontend Must:**
- Use Next.js Route Handlers (avoids browser CORS)
- Set `credentials: 'include'` if calling backend directly (not recommended)

---

## Environment Variables

### Backend (.env)
```bash
DATABASE_URL=mysql://grip:grip@db:3306/gripinvest
JWT_SECRET=devsecret
JWT_ISSUER=gripinvest
JWT_AUDIENCE=gripinvest-clients
ADMIN_EMAILS=admin@gripinvest.in
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=no-reply@gripinvest.in
OPENAI_API_KEY=
RATE_LIMIT_WINDOW_MINUTES=5
RATE_LIMIT_MAX=100
OTP_WINDOW_MINUTES=10
OTP_MAX_PER_WINDOW=5
ALLOWED_ORIGINS=http://localhost:3000
PORT=8080
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:8080
NODE_ENV=development
```

---

## Testing Recommendations

### Unit Tests (Jest + RTL)
- Auth forms (validation, submission)
- Product filters (query building)
- Invest form (amount validation, idempotency key generation)
- Decimal parsing utilities
- JWT decode/expiry checks

### Integration Tests (MSW)
- Login flow (success, 401, 429)
- Signup flow (success, duplicate email)
- Product list (filters, pagination)
- Invest (success, insufficient balance, min/max violations)
- Portfolio (with/without investments)
- Logs summary (errors vs no errors)

### E2E Tests (Playwright - Optional)
- Complete auth flow
- Product browse → invest → portfolio
- Admin product CRUD

---

## Deployment Checklist

### Backend
- [ ] Set production `JWT_SECRET` (strong random string)
- [ ] Configure `ALLOWED_ORIGINS` (frontend domain)
- [ ] Set `ADMIN_EMAILS` (production admin emails)
- [ ] Configure SMTP for password reset emails
- [ ] Set `OPENAI_API_KEY` for AI features (optional)
- [ ] Enable HTTPS
- [ ] Set up database backups
- [ ] Configure monitoring/logging

### Frontend
- [ ] Set `NEXT_PUBLIC_API_URL` to production backend
- [ ] Enable `secure: true` for cookies in production
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Configure analytics
- [ ] Test JWT expiry handling
- [ ] Verify all route handlers work
- [ ] Test rate limiting behavior
- [ ] Verify decimal parsing in production data

---

## Next Steps

1. **Immediate (Day 1-2)**
   - Update FE auth routes to use correct backend paths
   - Add wallet endpoints to API client
   - Implement idempotency key generation
   - Fix profile route paths

2. **Short-term (Day 3-5)**
   - Implement all Route Handlers from checklist
   - Add Zod validation to all forms
   - Test decimal handling thoroughly
   - Implement 401 global handler

3. **Medium-term (Week 2)**
   - Add wallet UI (Dashboard + topup page)
   - Implement product detail strategy
   - Add comprehensive error handling
   - Write integration tests

4. **Before Launch**
   - Load test rate limiting
   - Test JWT expiry edge cases
   - Verify admin role checks
   - Security audit (XSS, CSRF, etc.)
   - Performance optimization

---

## Support & Documentation

- **Swagger Docs:** `http://localhost:8080/api/docs`
- **Postman Collection:** `backend/postman/gripinvest.postman_collection.json`
- **Prisma Schema:** `backend/prisma/schema.prisma`
- **Test Coverage:** Run `npm run test:cov` in backend/

---

**Audit Complete.** All discrepancies documented. Frontend implementation can proceed with confidence.
