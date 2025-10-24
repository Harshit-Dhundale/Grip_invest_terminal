"use client"

import { useState } from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  RequestResetDtoSchema,
  ResetPasswordDtoSchema,
  type RequestResetDto,
  type ResetPasswordDto,
} from "@/lib/zod-schemas"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export default function ResetPage() {
  const [step, setStep] = useState<"email" | "otp">("email")
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)

  const emailForm = useForm<RequestResetDto>({
    resolver: zodResolver(RequestResetDtoSchema),
  })

  const resetForm = useForm<ResetPasswordDto>({
    resolver: zodResolver(ResetPasswordDtoSchema),
  })

  const onEmailSubmit = async (data: RequestResetDto) => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/request-password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const err = await response.json()
        setError(err.message || "Request failed")
        return
      }

      setEmail(data.email)
      setStep("otp")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const onResetSubmit = async (data: ResetPasswordDto) => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, email }),
      })

      if (!response.ok) {
        const err = await response.json()
        setError(err.message || "Reset failed")
        return
      }

      // Show success
      alert("Password reset successful! Please log in with your new password.")
      window.location.href = "/auth/login"
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="p-8">
      <h1 className="text-2xl font-bold mb-2">Reset your password</h1>
      <p className="text-[color:var(--muted)] mb-6">
        {step === "email" ? "Enter your email to receive a reset code" : "Enter the code and your new password"}
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-[color:var(--destructive-500)]/10 text-[color:var(--destructive-500)] text-sm">
          {error}
        </div>
      )}

      {step === "email" ? (
        <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <Input type="email" placeholder="you@example.com" {...emailForm.register("email")} />
            {emailForm.formState.errors.email && (
              <p className="text-xs text-[color:var(--destructive-500)] mt-1">
                {emailForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Sending..." : "Send Reset Code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Reset Code</label>
            <Input placeholder="123456" {...resetForm.register("otp")} />
            {resetForm.formState.errors.otp && (
              <p className="text-xs text-[color:var(--destructive-500)] mt-1">
                {resetForm.formState.errors.otp.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">New Password</label>
            <Input type="password" placeholder="••••••••" {...resetForm.register("newPassword")} />
            {resetForm.formState.errors.newPassword && (
              <p className="text-xs text-[color:var(--destructive-500)] mt-1">
                {resetForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Resetting..." : "Reset Password"}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full bg-transparent"
            onClick={() => {
              setStep("email")
              setError("")
            }}
          >
            Back
          </Button>
        </form>
      )}

      <p className="mt-6 text-sm text-center text-[color:var(--muted)]">
        Remember your password?{" "}
        <Link href="/auth/login" className="text-[color:var(--primary-500)] hover:underline">
          Sign in
        </Link>
      </p>
    </Card>
  )
}
