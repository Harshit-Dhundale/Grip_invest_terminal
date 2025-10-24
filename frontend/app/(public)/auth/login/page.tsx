"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { LoginDtoSchema, type LoginDto } from "@/lib/zod-schemas"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/lib/auth-store"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") || "/dashboard"
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const setUser = useAuthStore((state) => state.setUser)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginDto>({
    resolver: zodResolver(LoginDtoSchema),
  })

  const onSubmit = async (data: LoginDto) => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      })

      if (!response.ok) {
        const err = await response.json()
        setError(err.message || "Login failed")
        return
      }

      const result = await response.json()
      setUser(result.user)
      router.push(redirect)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="p-8">
      <h1 className="text-2xl font-bold mb-2">Welcome back</h1>
      <p style={{ color: "var(--muted)" }} className="mb-6">
        Sign in to your GripInvest account
      </p>

      {error && (
        <div
          style={{ backgroundColor: "rgba(239, 68, 68, 0.1)", color: "var(--destructive-500)" }}
          className="mb-4 p-3 rounded-lg text-sm"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <Input type="email" placeholder="you@example.com" {...register("email")} data-testid="login-email" />
          {errors.email && (
            <p style={{ color: "var(--destructive-500)" }} className="text-xs mt-1">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Password</label>
          <Input type="password" placeholder="••••••••" {...register("password")} data-testid="login-password" />
          {errors.password && (
            <p style={{ color: "var(--destructive-500)" }} className="text-xs mt-1">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" disabled={isLoading} data-testid="login-button">
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <div className="mt-6 space-y-2 text-sm text-center">
        <Link href="/auth/reset" style={{ color: "var(--primary-500)" }} className="block hover:underline">
          Forgot password?
        </Link>
        <p style={{ color: "var(--muted)" }}>
          Don't have an account?{" "}
          <Link href="/auth/signup" style={{ color: "var(--primary-500)" }} className="hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </Card>
  )
}
