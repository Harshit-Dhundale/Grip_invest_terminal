# Next.js Proxy Routes Checklist

**Implementation Guide for Frontend Route Handlers**

All API calls from the browser should go through Next.js Route Handlers to:
- Avoid CORS issues
- Securely handle JWT tokens in httpOnly cookies
- Add required headers (`x-request-id`, `Idempotency-Key`)
- Provide consistent error handling

---

## Route Handlers to Implement

### ✅ Auth Routes

#### `/app/api/auth/signup/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { SignupDtoSchema, SignupResponseSchema } from '@/lib/validators';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate with Zod
    const validated = SignupDtoSchema.parse(body);
    
    const response = await fetch(`${BACKEND_URL}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-request-id': crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }
    
    // Parse response
    const parsed = SignupResponseSchema.parse(data);
    
    // Set JWT in httpOnly cookie
    const res = NextResponse.json(
      { user: parsed.user, passwordAdvice: parsed.passwordAdvice },
      { status: 200 }
    );
    
    res.cookies.set('session', parsed.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60, // 1 hour (matches JWT expiry)
      path: '/',
    });
    
    return res;
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json(
        { message: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

---

#### `/app/api/auth/login/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { LoginDtoSchema, LoginResponseSchema } from '@/lib/validators';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = LoginDtoSchema.parse(body);
    
    const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-request-id': crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }
    
    const parsed = LoginResponseSchema.parse(data);
    
    const res = NextResponse.json(
      { user: parsed.user },
      { status: 200 }
    );
    
    res.cookies.set('session', parsed.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60,
      path: '/',
    });
    
    return res;
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Login failed' },
      { status: 400 }
    );
  }
}
```

---

#### `/app/api/auth/logout/route.ts`
```typescript
import { NextResponse } from 'next/server';

export async function POST() {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  
  res.cookies.delete('session');
  
  return res;
}
```

---

#### `/app/api/auth/request-reset/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { RequestResetDtoSchema } from '@/lib/validators';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = RequestResetDtoSchema.parse(body);
    
    const response = await fetch(`${BACKEND_URL}/api/auth/request-password-reset`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-request-id': crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    });
    
    const data = await response.json();
    
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Request failed' },
      { status: 400 }
    );
  }
}
```

---

#### `/app/api/auth/reset-password/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { ResetPasswordDtoSchema } from '@/lib/validators';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = ResetPasswordDtoSchema.parse(body);
    
    const response = await fetch(`${BACKEND_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-request-id': crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    });
    
    const data = await response.json();
    
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Reset failed' },
      { status: 400 }
    );
  }
}
```

---

### ✅ Products Routes

#### `/app/api/products/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { CreateProductDtoSchema } from '@/lib/validators';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

// GET /api/products (public)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    const response = await fetch(
      `${BACKEND_URL}/api/products?${searchParams.toString()}`,
      {
        method: 'GET',
        headers: {
          'x-request-id': crypto.randomUUID(),
        },
      }
    );
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// POST /api/products (admin only)
export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await req.json();
    const validated = CreateProductDtoSchema.parse(body);
    
    const response = await fetch(`${BACKEND_URL}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'x-request-id': crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Failed to create product' },
      { status: 400 }
    );
  }
}
```

---

#### `/app/api/products/[id]/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { UpdateProductDtoSchema } from '@/lib/validators';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

// PATCH /api/products/:id (admin only)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await req.json();
    const validated = UpdateProductDtoSchema.parse(body);
    
    const response = await fetch(`${BACKEND_URL}/api/products/${params.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'x-request-id': crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Failed to update product' },
      { status: 400 }
    );
  }
}

// DELETE /api/products/:id (admin only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const response = await fetch(`${BACKEND_URL}/api/products/${params.id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-request-id': crypto.randomUUID(),
      },
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
```

---

#### `/app/api/products/recommend/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const response = await fetch(`${BACKEND_URL}/api/products/recommend`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-request-id': crypto.randomUUID(),
      },
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch recommendations' },
      { status: 500 }
    );
  }
}
```

---

### ✅ Investments Routes

#### `/app/api/investments/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { InvestDtoSchema } from '@/lib/validators';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await req.json();
    const validated = InvestDtoSchema.parse(body);
    
    // Generate idempotency key
    const idempotencyKey = crypto.randomUUID();
    
    const response = await fetch(`${BACKEND_URL}/api/investments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Idempotency-Key': idempotencyKey,
        'x-request-id': crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Investment failed' },
      { status: 400 }
    );
  }
}
```

---

#### `/app/api/portfolio/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const response = await fetch(`${BACKEND_URL}/api/investments/portfolio`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-request-id': crypto.randomUUID(),
      },
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch portfolio' },
      { status: 500 }
    );
  }
}
```

---

### ✅ Logs Routes

#### `/app/api/logs/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const { searchParams } = new URL(req.url);
    
    const response = await fetch(
      `${BACKEND_URL}/api/logs?${searchParams.toString()}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-request-id': crypto.randomUUID(),
        },
      }
    );
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch logs' },
      { status: 500 }
    );
  }
}
```

---

#### `/app/api/logs/summary/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const { searchParams } = new URL(req.url);
    
    const response = await fetch(
      `${BACKEND_URL}/api/logs/summary?${searchParams.toString()}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-request-id': crypto.randomUUID(),
        },
      }
    );
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch summary' },
      { status: 500 }
    );
  }
}
```

---

### ✅ Profile Routes

#### `/app/api/profile/me/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const response = await fetch(`${BACKEND_URL}/api/profile/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-request-id': crypto.randomUUID(),
      },
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}
```

---

#### `/app/api/profile/risk/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { UpdateRiskDtoSchema } from '@/lib/validators';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function PATCH(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await req.json();
    const validated = UpdateRiskDtoSchema.parse(body);
    
    const response = await fetch(`${BACKEND_URL}/api/profile/risk`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'x-request-id': crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Update failed' },
      { status: 400 }
    );
  }
}
```

---

### ✅ Wallet Routes

#### `/app/api/wallet/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const response = await fetch(`${BACKEND_URL}/api/wallet`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-request-id': crypto.randomUUID(),
      },
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch wallet' },
      { status: 500 }
    );
  }
}
```

---

#### `/app/api/wallet/topup/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { TopupDtoSchema } from '@/lib/validators';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('session')?.value;
    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await req.json();
    const validated = TopupDtoSchema.parse(body);
    
    const idempotencyKey = crypto.randomUUID();
    
    const response = await fetch(`${BACKEND_URL}/api/wallet/topup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Idempotency-Key': idempotencyKey,
        'x-request-id': crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Topup failed' },
      { status: 400 }
    );
  }
}
```

---

### ✅ Health Route

#### `/app/api/health/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function GET(req: NextRequest) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/health`, {
      method: 'GET',
      headers: {
        'x-request-id': crypto.randomUUID(),
      },
    });
    
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: 'Health check failed' },
      { status: 500 }
    );
  }
}
```

---

## Implementation Checklist

- [ ] Create `/app/api/auth/signup/route.ts`
- [ ] Create `/app/api/auth/login/route.ts`
- [ ] Create `/app/api/auth/logout/route.ts`
- [ ] Create `/app/api/auth/request-reset/route.ts`
- [ ] Create `/app/api/auth/reset-password/route.ts`
- [ ] Create `/app/api/products/route.ts` (GET, POST)
- [ ] Create `/app/api/products/[id]/route.ts` (PATCH, DELETE)
- [ ] Create `/app/api/products/recommend/route.ts`
- [ ] Create `/app/api/investments/route.ts`
- [ ] Create `/app/api/portfolio/route.ts`
- [ ] Create `/app/api/logs/route.ts`
- [ ] Create `/app/api/logs/summary/route.ts`
- [ ] Create `/app/api/profile/me/route.ts`
- [ ] Create `/app/api/profile/risk/route.ts`
- [ ] Create `/app/api/wallet/route.ts`
- [ ] Create `/app/api/wallet/topup/route.ts`
- [ ] Create `/app/api/health/route.ts`

---

## Environment Variables

Create `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8080
NODE_ENV=development
```

For production:

```bash
NEXT_PUBLIC_API_URL=https://api.gripinvest.com
NODE_ENV=production
```

---

## Middleware for Auth Protection

Create `/middleware.ts`:

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('session')?.value;
  
  // Protected routes
  const protectedPaths = [
    '/dashboard',
    '/products/invest',
    '/portfolio',
    '/logs',
    '/profile',
  ];
  
  const isProtected = protectedPaths.some(path =>
    request.nextUrl.pathname.startsWith(path)
  );
  
  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/products/invest/:path*',
    '/portfolio/:path*',
    '/logs/:path*',
    '/profile/:path*',
  ],
};
```

---

## Error Handling Pattern

All route handlers should follow this pattern:

```typescript
try {
  // Validate input
  // Call backend
  // Return response
} catch (error) {
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      { message: 'Validation error', errors: error.errors },
      { status: 400 }
    );
  }
  
  return NextResponse.json(
    { message: error instanceof Error ? error.message : 'Unknown error' },
    { status: 500 }
  );
}
```

---

## Testing Route Handlers

Use Vitest or Jest:

```typescript
import { POST } from './route';
import { NextRequest } from 'next/server';

describe('POST /api/auth/login', () => {
  it('should return 401 for invalid credentials', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'test@example.com', password: 'wrong' }),
    });
    
    const res = await POST(req);
    expect(res.status).toBe(401);
  });
});
```

---

**All route handlers ready for implementation!**
