# Frontend Alignment Report

**Generated:** 2025-10-21  
**Backend Version:** 1.0.0  
**Auditor:** Backend → Frontend Integration Audit

---

## Executive Summary

The backend has been thoroughly audited against the proposed frontend plan. Overall alignment is **EXCELLENT** with minor path discrepancies that require frontend adjustments.

### Status by Feature

| Feature | Status | Notes |
|---------|--------|-------|
| **Auth** | ⚠️ **NEEDS ADJUSTMENT** | Path mismatch: backend uses `/auth/request-password-reset` not `/auth/reset` |
| **Health** | ✅ **ALIGNED** | Perfect match |
| **Products (List/Detail)** | ✅ **ALIGNED** | Public endpoints match, filters correct |
| **Products (Admin CRUD)** | ⚠️ **MISSING DETAIL ENDPOINT** | No GET `/api/products/:id` - only list endpoint exists |
| **Products (Recommend)** | ✅ **ALIGNED** | Requires JWT, returns sorted products |
| **Invest** | ✅ **ALIGNED** | Requires `Idempotency-Key` header |
| **Portfolio** | ✅ **ALIGNED** | Returns items + AI insights |
| **Logs** | ✅ **ALIGNED** | Filters and summary endpoint correct |
| **Profile** | ⚠️ **PATH MISMATCH** | Backend uses `/profile/me` and `/profile/risk`, not `/users` |
| **Wallet** | ⚠️ **NOT IN FE PLAN** | Backend has `/wallet` and `/wallet/topup` endpoints |

---

## Top 10 Discrepancies & Required Fixes

### 1. ⚠️ **CRITICAL: Password Reset Path Mismatch**
- **Frontend Plan:** `POST /api/auth/reset` (single endpoint)
- **Backend Reality:** 
  - `POST /api/auth/request-password-reset` (request OTP)
  - `POST /api/auth/reset-password` (confirm with OTP)
- **Fix:** Update FE to use two separate endpoints with correct paths

### 2. ⚠️ **CRITICAL: No Product Detail Endpoint**
- **Frontend Plan:** `GET /api/products/[id]`
- **Backend Reality:** Only `GET /api/products` (list with filters) exists
- **Fix:** Either:
  - Add backend endpoint for single product detail, OR
  - Frontend fetches list and filters client-side by ID

### 3. ⚠️ **Profile Endpoint Path Mismatch**
- **Frontend Plan:** `/api/users/me`, `/api/users/risk`
- **Backend Reality:** `/api/profile/me`, `/api/profile/risk`
- **Fix:** Update FE proxy routes to use `/profile` base path

### 4. ⚠️ **Wallet Endpoints Missing from FE Plan**
- **Backend Has:** `GET /api/wallet`, `POST /api/wallet/topup`
- **Frontend Plan:** No wallet management page
- **Fix:** Add wallet balance display (likely in Dashboard) and topup functionality

### 5. ⚠️ **Idempotency-Key Header Required**
- **Endpoints:** `POST /api/investments`, `POST /api/wallet/topup`
- **Requirement:** Must send `Idempotency-Key` header (any unique string)
- **Fix:** FE must generate UUID and send as header for these endpoints

### 6. ⚠️ **Decimals Returned as Strings**
- **Fields:** `balance`, `amount`, `annual_yield`, `min_investment`, `max_investment`, `expected_return`
- **Backend:** Prisma Decimal serializes to string in JSON
- **Fix:** FE Zod schemas must use `z.string()` and parse with `parseFloat()` for display

### 7. ⚠️ **Rate Limiting on Auth Endpoints**
- **Scope:** All `/api/auth/*` endpoints
- **Limit:** 100 requests per 5 minutes (configurable via env)
- **Error:** `429 Too Many Requests` with message "Too many requests, try later."
- **Fix:** FE should handle 429 and show user-friendly message

### 8. ⚠️ **X-Request-Id Header Recommended**
- **Middleware:** Backend logs all requests with `x-request-id`
- **Recommendation:** FE should generate and send this header for traceability
- **Fix:** Add to all API calls (UUID v4)

### 9. ⚠️ **CORS Credentials Required**
- **Backend Config:** `credentials: true`, `exposedHeaders: ['X-Request-Id']`
- **Fix:** FE must set `credentials: 'include'` in fetch calls (if using cookies for JWT)

### 10. ⚠️ **Admin Role Detection**
- **Backend Logic:** Admin status determined by `ADMIN_EMAILS` env var (comma-separated)
- **JWT Payload:** Includes `roles: ['admin']` or `roles: ['user']`
- **Fix:** FE must decode JWT to check roles for UI conditionals (show/hide admin features)

---

## Integration Risks

### 🔴 **HIGH RISK: JWT Expiry Handling**
- **Token Lifetime:** 60 minutes (hardcoded in `auth.service.ts`)
- **No Refresh Token:** Backend does not implement refresh tokens
- **Risk:** User sessions expire after 1 hour; no auto-renewal
- **Mitigation:** 
  - FE must handle 401 responses globally
  - Redirect to login on 401
  - Consider warning user at 55 minutes

### 🟡 **MEDIUM RISK: Decimal Precision**
- **Issue:** Prisma Decimal fields serialize as strings (`"1234.56"`)
- **Risk:** FE may incorrectly parse or display values
- **Mitigation:**
  - Use `z.string().transform(parseFloat)` in Zod
  - Display with `.toFixed(2)` for currency
  - Never use `Number()` directly on user input for amounts

### 🟡 **MEDIUM RISK: Idempotency Key Collisions**
- **Issue:** If same key sent twice, backend returns cached response
- **Risk:** FE retry logic may cause confusion if key is reused
- **Mitigation:**
  - Generate fresh UUID per request attempt
  - Store key in request metadata for debugging
  - Handle 200 responses that may be cached

### 🟡 **MEDIUM RISK: Throttling on Password Reset**
- **Limit:** 5 OTP requests per 10 minutes per user (configurable)
- **Behavior:** Backend returns `{ ok: true }` even when throttled (no user leak)
- **Risk:** User may not receive OTP but gets success message
- **Mitigation:** FE should inform user "OTP sent if email exists" (don't confirm)

### 🟢 **LOW RISK: AI Fallbacks**
- **Issue:** AI endpoints return fallback text when `OPENAI_API_KEY` not set
- **Risk:** None - graceful degradation
- **Note:** FE should not assume AI quality; display as-is

---

## Acceptance Checklist

Use this checklist to verify frontend implementation:

### Auth
- [ ] Login uses `POST /api/auth/login` with `{ email, password }`
- [ ] Signup uses `POST /api/auth/signup` with `{ first_name, last_name?, email, password, risk_appetite? }`
- [ ] Password reset uses TWO endpoints:
  - [ ] `POST /api/auth/request-password-reset` with `{ email }`
  - [ ] `POST /api/auth/reset-password` with `{ email, otp, newPassword }`
- [ ] JWT stored in httpOnly cookie via Next.js Route Handler
- [ ] 401 responses trigger logout and redirect to login
- [ ] Rate limit 429 errors display user-friendly message

### Products
- [ ] List uses `GET /api/products?page=1&pageSize=10&investment_type=bond&risk_level=low&min_yield=5&max_yield=10`
- [ ] Product detail either:
  - [ ] Fetches from list and filters by ID, OR
  - [ ] Backend adds `GET /api/products/:id` endpoint
- [ ] Recommend uses `GET /api/products/recommend` (requires JWT)
- [ ] Admin create uses `POST /api/products` with bearer token and admin role check
- [ ] Admin update uses `PATCH /api/products/:id`
- [ ] Admin delete uses `DELETE /api/products/:id`

### Investments
- [ ] Create uses `POST /api/investments` with `{ product_id, amount }`
- [ ] Sends `Idempotency-Key` header (UUID)
- [ ] Handles errors: `Product not found`, `Below min investment`, `Above max investment`, `Insufficient balance`
- [ ] Portfolio uses `GET /api/investments/portfolio`
- [ ] Portfolio response includes `totalInvested`, `totalExpectedReturn`, `items[]`, `insights`

### Logs
- [ ] List uses `GET /api/logs?userId=...&email=...&page=1&pageSize=20`
- [ ] Summary uses `GET /api/logs/summary?userId=...&email=...`
- [ ] Both require JWT

### Profile
- [ ] Get user uses `GET /api/profile/me` (NOT `/api/users/me`)
- [ ] Update risk uses `PATCH /api/profile/risk` with `{ risk_appetite }`

### Wallet
- [ ] Get balance uses `GET /api/wallet`
- [ ] Topup uses `POST /api/wallet/topup` with `{ amount }` and `Idempotency-Key` header

### Health
- [ ] Health check uses `GET /api/health`
- [ ] Returns `{ service: 'ok', db: 'ok' }` or `{ service: 'ok', db: 'down' }`

### Headers & CORS
- [ ] All requests include `x-request-id` header (UUID)
- [ ] Idempotent endpoints include `Idempotency-Key` header
- [ ] Protected endpoints include `Authorization: Bearer <token>`
- [ ] Fetch uses `credentials: 'include'` if using cookies

### Data Types
- [ ] All decimal fields (balance, amount, yield, etc.) parsed as strings
- [ ] Zod schemas use `z.string()` for decimals, transform to number for calculations
- [ ] Currency displayed with `.toFixed(2)`

---

## Recommended Frontend Adjustments

### 1. Update API Client Paths
```typescript
// ❌ WRONG (from FE plan)
POST /api/auth/reset

// ✅ CORRECT
POST /api/auth/request-password-reset
POST /api/auth/reset-password
```

### 2. Add Wallet Management
```typescript
// Add to Dashboard or Profile
GET /api/wallet → { id, user_id, balance: "1234.56" }
POST /api/wallet/topup + Idempotency-Key
```

### 3. Fix Profile Routes
```typescript
// ❌ WRONG
GET /api/users/me

// ✅ CORRECT
GET /api/profile/me
PATCH /api/profile/risk
```

### 4. Handle Product Detail
Option A: Client-side filter
```typescript
const product = products.find(p => p.id === productId);
```

Option B: Request backend to add endpoint
```typescript
GET /api/products/:id → single product
```

### 5. Add Idempotency Key Generator
```typescript
import { v4 as uuid } from 'uuid';

function generateIdempotencyKey() {
  return uuid();
}

// Use in invest/topup
headers: {
  'Idempotency-Key': generateIdempotencyKey(),
}
```

---

## Backend API Surface Summary

**Total Endpoints:** 18  
**Public:** 2 (health, products list)  
**JWT Required:** 14  
**Admin Only:** 3 (product create/update/delete)  
**Idempotency Required:** 2 (invest, topup)

**Global Prefix:** `/api`  
**Rate Limited:** `/api/auth/*` (100 req/5min)  
**Swagger Docs:** `/api/docs`

---

## Next Steps

1. **Update FE route handlers** to match backend paths (especially auth reset and profile)
2. **Add wallet endpoints** to FE API client and UI
3. **Implement idempotency key** generation for invest/topup
4. **Add product detail strategy** (client filter or request backend endpoint)
5. **Test decimal handling** thoroughly with Zod schemas
6. **Implement 401 global handler** for JWT expiry
7. **Add rate limit error handling** for auth endpoints
8. **Generate x-request-id** for all API calls

---

**Audit Complete.** See `FRONTEND_ENDPOINT_MAP.md` for detailed endpoint specifications.
