import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

function decodeJwt(token: string): { exp: number } | null {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return null
    const payload = JSON.parse(atob(parts[1]))
    return payload
  } catch {
    return null
  }
}

function isTokenExpired(token: string): boolean {
  const payload = decodeJwt(token)
  if (!payload) return true
  return Date.now() >= payload.exp * 1000
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get("session")?.value

  const protectedPaths = ["/dashboard", "/portfolio", "/logs", "/profile"]

  const publicPaths = ["/", "/auth/login", "/auth/signup", "/auth/reset", "/products"]

  const isProtected = protectedPaths.some((path) => pathname.startsWith(path))
  const isPublic = publicPaths.some((path) => pathname === path || pathname.startsWith(path))

  if (isProtected) {
    if (!token || isTokenExpired(token)) {
      const url = new URL("/auth/login", request.url)
      url.searchParams.set("redirect", pathname)
      return NextResponse.redirect(url)
    }
  }

  if (pathname.startsWith("/auth/") && token && !isTokenExpired(token)) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  const response = NextResponse.next()

  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")

  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline';",
    )
  }

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
