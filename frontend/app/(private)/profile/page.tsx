"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { UpdateRiskDtoSchema, type UpdateRiskDto, type User } from "@/lib/zod-schemas"

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>("")
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdateRiskDto>({
    resolver: zodResolver(UpdateRiskDtoSchema),
  })

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/profile/me", { credentials: "include" })
        if (!response.ok) throw new Error("Failed to fetch profile")

        const data = await response.json()
        setUser(data)
        reset({ risk_appetite: data.risk_appetite })
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load profile")
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [reset])

  const onSubmit = async (data: UpdateRiskDto) => {
    setIsSaving(true)
    try {
      const response = await fetch("/api/profile/risk", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      })

      if (!response.ok) throw new Error("Failed to update profile")

      const updated = await response.json()
      setUser(updated)
      setIsEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) return <div className="text-center py-12">Loading profile...</div>
  if (error) return <div className="text-center py-12 text-[color:var(--destructive-500)]">{error}</div>
  if (!user) return <div className="text-center py-12">No profile data</div>

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold mb-2">Profile</h1>
        <p className="text-[color:var(--muted)]">Manage your account settings and preferences</p>
      </div>

      {/* Personal Information */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Personal Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">First Name</label>
            <Input value={user.first_name} disabled />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Last Name</label>
            <Input value={user.last_name || ""} disabled />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <Input value={user.email} disabled />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Member Since</label>
            <Input value={new Date(user.created_at).toLocaleDateString()} disabled />
          </div>
        </div>
      </Card>

      {/* Risk Appetite */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Risk Appetite</h3>
          {!isEditing && (
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
          )}
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-3">Select your risk preference</label>
              <div className="space-y-2">
                {["low", "moderate", "high"].map((level) => (
                  <label
                    key={level}
                    className="flex items-center gap-3 p-3 rounded-lg border border-[color:var(--border)] cursor-pointer hover:bg-[color:var(--surface-2)]"
                  >
                    <input type="radio" value={level} {...register("risk_appetite")} className="w-4 h-4" />
                    <span className="font-medium capitalize">{level} Risk</span>
                    <span className="text-sm text-[color:var(--muted)]">
                      {level === "low" && "Conservative, stable returns"}
                      {level === "moderate" && "Balanced growth and stability"}
                      {level === "high" && "Aggressive growth potential"}
                    </span>
                  </label>
                ))}
              </div>
              {errors.risk_appetite && (
                <p className="text-xs text-[color:var(--destructive-500)] mt-2">{errors.risk_appetite.message}</p>
              )}
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditing(false)
                  reset({ risk_appetite: user.risk_appetite })
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="p-4 rounded-lg bg-[color:var(--surface-2)]">
            <p className="font-medium capitalize">{user.risk_appetite} Risk</p>
            <p className="text-sm text-[color:var(--muted)] mt-1">
              {user.risk_appetite === "low" && "You prefer conservative investments with stable returns."}
              {user.risk_appetite === "moderate" && "You prefer a balanced mix of growth and stability."}
              {user.risk_appetite === "high" && "You prefer aggressive investments with higher growth potential."}
            </p>
          </div>
        )}
      </Card>

      {/* Security */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Security</h3>
        <div className="space-y-3">
          <p className="text-sm text-[color:var(--muted)]">Manage your password and security settings</p>
          <Link href="/auth/reset">
            <Button variant="outline" className="w-full bg-transparent">
              Change Password
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
