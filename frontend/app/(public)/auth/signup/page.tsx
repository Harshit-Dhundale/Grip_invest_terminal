"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SignupDtoSchema, type SignupDto } from "@/lib/zod-schemas"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/lib/auth-store"

export default function SignupPage() {
  const router = useRouter()
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [passwordAdvice, setPasswordAdvice] = useState<string[]>([])
  const setUser = useAuthStore((state) => state.setUser)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<SignupDto>({
    resolver: zodResolver(SignupDtoSchema),
    defaultValues: { risk_appetite: "moderate" },
  })

  const onSubmit = async (data: SignupDto) => {
    setIsLoading(true)
    setError("")
    setPasswordAdvice([])

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      })

      if (!response.ok) {
        const err = await response.json()
        setError(err.message || "Signup failed")
        return
      }

      const result = await response.json()
      setUser(result.user)
      if (result.passwordAdvice) {
        setPasswordAdvice(result.passwordAdvice)
      }

      // Show success and redirect
      setTimeout(() => router.push("/dashboard"), 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="p-8">
      <h1 className="text-2xl font-bold mb-2">Create your account</h1>
      <p className="text-[color:var(--muted)] mb-6">Join GripInvest and start investing smarter</p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-[color:var(--destructive-500)]/10 text-[color:var(--destructive-500)] text-sm">
          {error}
        </div>
      )}

      {passwordAdvice.length > 0 && (
        <div className="mb-4 p-3 rounded-lg bg-[color:var(--accent-500)]/10 text-[color:var(--accent-500)] text-sm">
          <p className="font-medium mb-1">Password Strength Tips:</p>
          <ul className="list-disc list-inside space-y-1">
            {passwordAdvice.map((advice, i) => (
              <li key={i}>{advice}</li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">First Name</label>
            <Input placeholder="John" {...register("first_name")} />
            {errors.first_name && (
              <p className="text-xs text-[color:var(--destructive-500)] mt-1">{errors.first_name.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Last Name</label>
            <Input placeholder="Doe" {...register("last_name")} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Email</label>
          <Input type="email" placeholder="you@example.com" {...register("email")} />
          {errors.email && <p className="text-xs text-[color:var(--destructive-500)] mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Password</label>
          <Input type="password" placeholder="••••••••" {...register("password")} />
          {errors.password && (
            <p className="text-xs text-[color:var(--destructive-500)] mt-1">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Risk Appetite</label>
          <select {...register("risk_appetite")} className="input-base">
            <option value="low">Low Risk</option>
            <option value="moderate">Moderate Risk</option>
            <option value="high">High Risk</option>
          </select>
        </div>

        <Button type="submit" className="w-full" disabled={isLoading} data-testid="signup-button">
          {isLoading ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-center text-[color:var(--muted)]">
        Already have an account?{" "}
        <Link href="/auth/login" className="text-[color:var(--primary-500)] hover:underline">
          Sign in
        </Link>
      </p>
    </Card>
  )
}
