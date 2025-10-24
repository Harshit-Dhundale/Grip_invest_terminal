# Next.js Middleware Implementation Guide

**Purpose:** Protect private routes and handle authentication at the edge.

---

## Middleware Configuration

Create `/middleware.ts` in your Next.js project root:

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// JWT decode helper (client-safe, for routing only)
function decodeJwt(token: string): { exp: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    return payload;
  } catch {
    return null;
  }
}

// Check if JWT is expired
function isTokenExpired(token: string): boolean {
  const payload = decodeJwt(token);
  if (!payload) return true;
  return Date.now() >= payload.exp * 1000;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get session token from cookie
  const token = request.cookies.get('session')?.value;
  
  // Define protected routes
  const protectedPaths = [
    '/dashboard',
    '/portfolio',
    '/logs',
    '/profile',
    '/products/invest',
  ];
  
  // Define public routes (explicitly allowed without auth)
  const publicPaths = [
    '/',
    '/auth/login',
    '/auth/signup',
    '/auth/reset',
    '/products', // Public product listing
  ];
  
  // Check if current path is protected
  const isProtected = protectedPaths.some(path => pathname.startsWith(path));
  const isPublic = publicPaths.some(path => pathname === path || pathname.startsWith(path));
  
  // If accessing protected route without token or with expired token
  if (isProtected) {
    if (!token || isTokenExpired(token)) {
      // Store the intended destination
      const url = new URL('/auth/login', request.url);
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
  }
  
  // If accessing auth pages while already logged in, redirect to dashboard
  if (pathname.startsWith('/auth/') && token && !isTokenExpired(token)) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  // Add security headers
  const response = NextResponse.next();
  
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Add CSP in production
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
    );
  }
  
  return response;
}

// Configure which routes middleware runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

---

## Enhanced Middleware with Role Checking

For admin-only routes:

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

interface JwtPayload {
  sub: string;
  email: string;
  roles: string[];
  exp: number;
}

function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    return payload as JwtPayload;
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const payload = decodeJwt(token);
  if (!payload) return true;
  return Date.now() >= payload.exp * 1000;
}

function hasRole(token: string, role: string): boolean {
  const payload = decodeJwt(token);
  return payload?.roles?.includes(role) ?? false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('session')?.value;
  
  // Admin-only routes
  const adminPaths = [
    '/admin',
    '/products/create',
    '/products/edit',
  ];
  
  // Protected routes (any authenticated user)
  const protectedPaths = [
    '/dashboard',
    '/portfolio',
    '/logs',
    '/profile',
  ];
  
  // Public routes
  const publicPaths = [
    '/',
    '/auth/login',
    '/auth/signup',
    '/auth/reset',
    '/products',
  ];
  
  const isAdmin = adminPaths.some(path => pathname.startsWith(path));
  const isProtected = protectedPaths.some(path => pathname.startsWith(path));
  const isPublic = publicPaths.some(path => pathname === path || pathname.startsWith(path));
  
  // Check admin routes
  if (isAdmin) {
    if (!token || isTokenExpired(token)) {
      const url = new URL('/auth/login', request.url);
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
    
    if (!hasRole(token, 'admin')) {
      // Not an admin, redirect to dashboard with error
      const url = new URL('/dashboard', request.url);
      url.searchParams.set('error', 'unauthorized');
      return NextResponse.redirect(url);
    }
  }
  
  // Check protected routes
  if (isProtected) {
    if (!token || isTokenExpired(token)) {
      const url = new URL('/auth/login', request.url);
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
  }
  
  // Redirect logged-in users away from auth pages
  if (pathname.startsWith('/auth/') && token && !isTokenExpired(token)) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  const response = NextResponse.next();
  
  // Security headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

---

## Middleware with User Context (Edge-Compatible)

For passing user info to server components:

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('session')?.value;
  
  const response = NextResponse.next();
  
  // Add user context to request headers (for server components)
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      // Add user ID and roles as headers
      response.headers.set('x-user-id', payload.sub);
      response.headers.set('x-user-email', payload.email);
      response.headers.set('x-user-roles', JSON.stringify(payload.roles));
    } catch {
      // Invalid token, clear cookie
      response.cookies.delete('session');
    }
  }
  
  // Protected route logic...
  const protectedPaths = ['/dashboard', '/portfolio', '/logs', '/profile'];
  const isProtected = protectedPaths.some(path => pathname.startsWith(path));
  
  if (isProtected && !token) {
    const url = new URL('/auth/login', request.url);
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }
  
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

Then in server components:

```typescript
import { headers } from 'next/headers';

export default async function DashboardPage() {
  const headersList = headers();
  const userId = headersList.get('x-user-id');
  const roles = JSON.parse(headersList.get('x-user-roles') || '[]');
  
  // Use userId and roles for server-side data fetching
  // ...
}
```

---

## Redirect After Login

In your login page:

```typescript
'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  
  async function handleLogin(email: string, password: string) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (res.ok) {
      // Redirect to intended destination
      router.push(redirect);
    } else {
      // Handle error
    }
  }
  
  // ...
}
```

---

## Logout Handler

In your logout component:

```typescript
'use client';

import { useRouter } from 'next/navigation';

export function LogoutButton() {
  const router = useRouter();
  
  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/auth/login');
  }
  
  return <button onClick={handleLogout}>Logout</button>;
}
```

---

## Testing Middleware

Create `middleware.test.ts`:

```typescript
import { NextRequest } from 'next/server';
import { middleware } from './middleware';

describe('Middleware', () => {
  it('should redirect unauthenticated users from protected routes', () => {
    const req = new NextRequest('http://localhost:3000/dashboard');
    const res = middleware(req);
    
    expect(res.status).toBe(307); // Redirect
    expect(res.headers.get('location')).toContain('/auth/login');
  });
  
  it('should allow authenticated users to access protected routes', () => {
    const req = new NextRequest('http://localhost:3000/dashboard');
    req.cookies.set('session', 'valid-jwt-token');
    
    const res = middleware(req);
    
    expect(res.status).toBe(200);
  });
  
  it('should redirect logged-in users away from auth pages', () => {
    const req = new NextRequest('http://localhost:3000/auth/login');
    req.cookies.set('session', 'valid-jwt-token');
    
    const res = middleware(req);
    
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toContain('/dashboard');
  });
});
```

---

## Best Practices

1. **Keep middleware lightweight** - Runs on every request
2. **Use edge-compatible code** - No Node.js APIs
3. **Decode JWT client-side only for routing** - Never trust client-decoded JWTs for authorization
4. **Always verify JWT on server** - In Route Handlers and Server Components
5. **Handle expired tokens gracefully** - Redirect to login with return URL
6. **Add security headers** - X-Frame-Options, CSP, etc.
7. **Test edge cases** - Expired tokens, missing cookies, invalid JWTs

---

## Common Pitfalls

❌ **Don't do this:**
```typescript
// Using Node.js APIs in middleware (not edge-compatible)
import jwt from 'jsonwebtoken';
jwt.verify(token, secret); // ❌ Won't work on edge
```

✅ **Do this instead:**
```typescript
// Client-safe JWT decode for routing only
const payload = JSON.parse(atob(token.split('.')[1]));
// Then verify on server in Route Handler
```

---

❌ **Don't do this:**
```typescript
// Trusting client-decoded JWT for authorization
const payload = decodeJwt(token);
if (payload.roles.includes('admin')) {
  // ❌ Client can manipulate this
}
```

✅ **Do this instead:**
```typescript
// Use middleware for routing, verify on server
// In Route Handler:
const token = req.cookies.get('session')?.value;
const verified = jwt.verify(token, secret); // ✅ Server-side verification
```

---

## Deployment Notes

### Vercel
- Middleware runs on Vercel Edge Network
- Extremely fast, runs close to users
- Limited to edge-compatible code

### Self-Hosted
- Middleware runs in Node.js runtime
- Can use full Node.js APIs if not using edge runtime
- Configure via `next.config.js`:

```javascript
module.exports = {
  experimental: {
    runtime: 'nodejs', // or 'edge'
  },
};
```

---

**Middleware implementation complete!** Use this as a foundation for authentication and authorization in your Next.js app.
