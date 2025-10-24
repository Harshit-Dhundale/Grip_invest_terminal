# Frontend Integration Documentation

**Complete guide for building the GripInvest frontend that integrates with the NestJS backend.**

---

## 📚 Documentation Index

This repository contains comprehensive documentation for frontend integration:

### 1. **AUDIT_SUMMARY.md** 
📋 **Start here** - Executive summary of the audit with key findings and next steps.

**Contains:**
- Quick overview of what's correct and what needs adjustment
- Critical path discrepancies
- Data type considerations (decimals as strings)
- JWT details and expiry handling
- Environment variables
- Deployment checklist

---

### 2. **FRONTEND_ALIGNMENT_REPORT.md**
⚠️ **Detailed discrepancy analysis** - Feature-by-feature alignment check.

**Contains:**
- Status by feature (Auth, Products, Invest, Portfolio, Logs, Profile)
- Top 10 discrepancies with concrete fixes
- Integration risks (JWT expiry, decimals, idempotency, throttling)
- Acceptance checklist (tick off as you implement)
- Recommended frontend adjustments

---

### 3. **FRONTEND_ENDPOINT_MAP.md**
🗺️ **Complete API reference** - Every endpoint with request/response examples.

**Contains:**
- Comprehensive endpoint table (18 endpoints)
- Detailed request/response examples for each endpoint
- Query parameters, body schemas, response shapes
- Error cases with exact status codes and messages
- Common error response patterns
- JWT payload structure

---

### 4. **frontend-zod-schemas.ts**
🔒 **Type-safe validation** - Zod schemas mirroring backend DTOs.

**Contains:**
- All request/response Zod schemas
- Decimal handling helpers (`coerceDecimal`, `parseDecimal`)
- Utility functions (`formatCurrency`, `isAdmin`, `decodeJwt`)
- TypeScript types for all entities
- Enum definitions matching backend

---

### 5. **proxy-routes-checklist.md**
🔌 **Route Handler implementation** - Next.js API routes for backend proxy.

**Contains:**
- 17 Route Handler implementations (copy-paste ready)
- Cookie handling for JWT storage
- Idempotency key generation
- Error handling patterns
- Middleware for auth protection
- Testing examples

---

### 6. **openapi.generated.yml**
📖 **OpenAPI specification** - Machine-readable API documentation.

**Contains:**
- OpenAPI 3.0 spec for all endpoints
- Schema definitions
- Request/response examples
- Security schemes (Bearer auth)
- Can be imported into Postman, Swagger UI, or code generators

---

### 7. **MIDDLEWARE_GUIDE.md**
🛡️ **Authentication middleware** - Next.js middleware for route protection.

**Contains:**
- Basic middleware implementation
- Enhanced middleware with role checking
- User context passing to server components
- Redirect after login handling
- Testing examples
- Best practices and common pitfalls

---

### 8. **frontend.env.template**
⚙️ **Environment configuration** - Template for frontend environment variables.

**Contains:**
- All required environment variables
- Optional feature flags
- Production configuration examples
- Security notes
- UI configuration options

---

## 🚀 Quick Start Guide

### Step 1: Review the Audit
```bash
# Read these in order:
1. AUDIT_SUMMARY.md          # 5 min - Get the big picture
2. FRONTEND_ALIGNMENT_REPORT.md  # 10 min - Understand discrepancies
3. FRONTEND_ENDPOINT_MAP.md  # 15 min - Learn the API
```

### Step 2: Set Up Your Project
```bash
# Create Next.js app
npx create-next-app@latest gripinvest-frontend --typescript --tailwind --app

cd gripinvest-frontend

# Install dependencies
npm install zod @tanstack/react-query zustand
npm install -D @types/node

# Copy environment template
cp ../frontend.env.template .env.local

# Edit .env.local
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### Step 3: Copy Zod Schemas
```bash
# Copy the Zod schemas file
cp ../frontend-zod-schemas.ts ./lib/validators.ts

# Or create lib/validators.ts and paste the content
```

### Step 4: Implement Route Handlers
```bash
# Follow proxy-routes-checklist.md
# Create each Route Handler in app/api/

# Priority order:
1. app/api/auth/login/route.ts
2. app/api/auth/signup/route.ts
3. app/api/auth/logout/route.ts
4. app/api/products/route.ts
5. app/api/investments/route.ts
# ... (see checklist for all 17 handlers)
```

### Step 5: Add Middleware
```bash
# Copy middleware from MIDDLEWARE_GUIDE.md
# Create middleware.ts in project root
```

### Step 6: Build Pages
```bash
# Follow the frontend plan:
app/(public)/
  - page.tsx (landing)
  - auth/login/page.tsx
  - auth/signup/page.tsx
  - auth/reset/page.tsx

app/(private)/
  - dashboard/page.tsx
  - products/page.tsx
  - portfolio/page.tsx
  - logs/page.tsx
  - profile/page.tsx
```

---

## 🎯 Critical Implementation Notes

### 1. Password Reset Flow
**❌ Wrong (from original plan):**
```typescript
POST /api/auth/reset
```

**✅ Correct (actual backend):**
```typescript
// Step 1: Request OTP
POST /api/auth/request-password-reset
Body: { email }

// Step 2: Reset with OTP
POST /api/auth/reset-password
Body: { email, otp, newPassword }
```

---

### 2. Profile Endpoints
**❌ Wrong:**
```typescript
GET /api/users/me
PATCH /api/users/risk
```

**✅ Correct:**
```typescript
GET /api/profile/me
PATCH /api/profile/risk
```

---

### 3. Decimal Handling
**❌ Wrong:**
```typescript
const balance = data.balance; // number
const total = balance + 100;
```

**✅ Correct:**
```typescript
const balance = parseFloat(data.balance); // "15000.50" → 15000.50
const total = balance + 100;
const formatted = formatCurrency(total); // "₹15,100.50"
```

---

### 4. Idempotency Key
**❌ Wrong:**
```typescript
fetch('/api/investments', {
  method: 'POST',
  body: JSON.stringify({ product_id, amount }),
});
```

**✅ Correct:**
```typescript
fetch('/api/investments', {
  method: 'POST',
  headers: {
    'Idempotency-Key': crypto.randomUUID(),
  },
  body: JSON.stringify({ product_id, amount }),
});
```

---

### 5. JWT Storage
**❌ Wrong:**
```typescript
// Storing JWT in localStorage
localStorage.setItem('token', data.token);
```

**✅ Correct:**
```typescript
// In Route Handler (server-side)
const res = NextResponse.json({ user: data.user });
res.cookies.set('session', data.token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 60 * 60,
});
```

---

## 📋 Implementation Checklist

### Phase 1: Foundation (Days 1-2)
- [ ] Create Next.js project
- [ ] Copy Zod schemas to `lib/validators.ts`
- [ ] Copy environment template to `.env.local`
- [ ] Install dependencies (zod, react-query, zustand)
- [ ] Set up TailwindCSS + shadcn/ui
- [ ] Create middleware.ts

### Phase 2: Auth (Days 3-4)
- [ ] Implement `/api/auth/login` Route Handler
- [ ] Implement `/api/auth/signup` Route Handler
- [ ] Implement `/api/auth/logout` Route Handler
- [ ] Implement `/api/auth/request-reset` Route Handler
- [ ] Implement `/api/auth/reset-password` Route Handler
- [ ] Create login page
- [ ] Create signup page
- [ ] Create reset password page (2-step flow)
- [ ] Test auth flow end-to-end

### Phase 3: Products (Days 5-6)
- [ ] Implement `/api/products` Route Handler (GET, POST)
- [ ] Implement `/api/products/[id]` Route Handler (PATCH, DELETE)
- [ ] Implement `/api/products/recommend` Route Handler
- [ ] Create products list page with filters
- [ ] Create product detail page (or client-side filter)
- [ ] Add "Recommend for me" button
- [ ] Test admin CRUD (if admin user)

### Phase 4: Investments & Portfolio (Days 7-8)
- [ ] Implement `/api/investments` Route Handler
- [ ] Implement `/api/portfolio` Route Handler
- [ ] Create invest form with validation
- [ ] Add idempotency key generation
- [ ] Create portfolio page with chart
- [ ] Display AI insights
- [ ] Test insufficient balance error
- [ ] Test min/max investment validation

### Phase 5: Wallet (Day 9)
- [ ] Implement `/api/wallet` Route Handler
- [ ] Implement `/api/wallet/topup` Route Handler
- [ ] Add wallet balance to Dashboard
- [ ] Create topup form
- [ ] Test idempotency

### Phase 6: Logs & Profile (Day 10)
- [ ] Implement `/api/logs` Route Handler
- [ ] Implement `/api/logs/summary` Route Handler
- [ ] Implement `/api/profile/me` Route Handler
- [ ] Implement `/api/profile/risk` Route Handler
- [ ] Create logs page with filters
- [ ] Add AI summary button
- [ ] Create profile page
- [ ] Test risk appetite update

### Phase 7: Polish (Days 11-12)
- [ ] Add loading states
- [ ] Add error states
- [ ] Add empty states
- [ ] Implement global 401 handler
- [ ] Add rate limit error handling
- [ ] Test JWT expiry flow
- [ ] Add toasts/notifications
- [ ] Accessibility audit

### Phase 8: Testing (Days 13-14)
- [ ] Write unit tests for forms
- [ ] Write unit tests for utilities
- [ ] Write integration tests with MSW
- [ ] Test decimal parsing
- [ ] Test idempotency
- [ ] Test admin role checks
- [ ] Achieve 75%+ coverage

---

## 🔍 Testing Strategy

### Unit Tests
```typescript
// Example: Decimal parsing
import { parseDecimal, formatCurrency } from '@/lib/validators';

test('parseDecimal handles string decimals', () => {
  expect(parseDecimal('1234.56')).toBe(1234.56);
  expect(parseDecimal(null, 0)).toBe(0);
});

test('formatCurrency formats correctly', () => {
  expect(formatCurrency('1234.56')).toBe('₹1,234.56');
});
```

### Integration Tests (MSW)
```typescript
// Example: Login flow
import { rest } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  rest.post('/api/auth/login', (req, res, ctx) => {
    return res(
      ctx.json({
        token: 'mock-jwt',
        user: { id: '1', email: 'test@example.com', roles: ['user'] },
      })
    );
  })
);

test('login success', async () => {
  const { result } = renderHook(() => useLogin());
  await result.current.mutate({ email: 'test@example.com', password: 'pass' });
  expect(result.current.isSuccess).toBe(true);
});
```

---

## 🚨 Common Errors & Solutions

### Error: "Missing Idempotency-Key header"
**Solution:** Add header to invest/topup requests
```typescript
headers: { 'Idempotency-Key': crypto.randomUUID() }
```

### Error: "Invalid credentials" (401)
**Solution:** Check email/password, ensure backend is running

### Error: "Forbidden resource" (403)
**Solution:** User is not admin, check JWT roles array

### Error: "Insufficient balance" (400)
**Solution:** Topup wallet before investing

### Error: Rate limit (429)
**Solution:** Wait 5 minutes or reduce auth request frequency

### Error: Decimal parsing issues
**Solution:** Use `parseFloat(stringValue)` not `Number(stringValue)`

---

## 📊 Performance Optimization

1. **Use React Query for caching**
   ```typescript
   const { data } = useQuery({
     queryKey: ['products', filters],
     queryFn: () => fetchProducts(filters),
     staleTime: 5 * 60 * 1000, // 5 minutes
   });
   ```

2. **Implement pagination**
   ```typescript
   const { data } = useInfiniteQuery({
     queryKey: ['products'],
     queryFn: ({ pageParam = 1 }) => fetchProducts({ page: pageParam }),
     getNextPageParam: (lastPage) => lastPage.page + 1,
   });
   ```

3. **Optimize images**
   ```typescript
   import Image from 'next/image';
   <Image src="/logo.png" width={200} height={50} alt="Logo" />
   ```

4. **Code splitting**
   ```typescript
   const AdminPanel = dynamic(() => import('./AdminPanel'), {
     loading: () => <Spinner />,
   });
   ```

---

## 🔐 Security Checklist

- [ ] JWT stored in httpOnly cookie (not localStorage)
- [ ] CSRF protection via SameSite cookie attribute
- [ ] XSS prevention via React's built-in escaping
- [ ] Input validation with Zod on all forms
- [ ] Rate limiting handled gracefully
- [ ] Sensitive data not logged to console
- [ ] HTTPS enforced in production
- [ ] Security headers set in middleware
- [ ] Admin routes protected by role check
- [ ] JWT expiry handled globally

---

## 📞 Support & Resources

- **Backend Swagger Docs:** http://localhost:8080/api/docs
- **Postman Collection:** `backend/postman/gripinvest.postman_collection.json`
- **Prisma Schema:** `backend/prisma/schema.prisma`
- **Test Coverage:** Run `npm run test:cov` in backend/

---

## 🎉 Success Criteria

Your frontend is ready when:

✅ All 17 Route Handlers implemented  
✅ Middleware protects private routes  
✅ Login/signup/reset flows work end-to-end  
✅ Products list with filters displays correctly  
✅ Invest flow handles all error cases  
✅ Portfolio displays with AI insights  
✅ Logs page filters and summarizes errors  
✅ Profile updates risk appetite  
✅ Wallet topup works with idempotency  
✅ Admin users can CRUD products  
✅ Decimals parse and display correctly  
✅ JWT expiry redirects to login  
✅ Rate limiting shows user-friendly message  
✅ Tests achieve 75%+ coverage  
✅ Accessibility score 90+ (Lighthouse)  

---

**Ready to build!** Start with `AUDIT_SUMMARY.md` and follow the implementation checklist. Good luck! 🚀
