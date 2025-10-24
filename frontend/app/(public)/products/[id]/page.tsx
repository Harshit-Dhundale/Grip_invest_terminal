"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { InvestDtoSchema, type InvestDto, type Product, formatCurrency, parseDecimal } from "@/lib/zod-schemas"
import { useAuthStore } from "@/lib/auth-store"
import { ArrowLeft } from "lucide-react"

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string
  const user = useAuthStore((state) => state.user)

  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>("")
  const [isInvesting, setIsInvesting] = useState(false)
  const [investError, setInvestError] = useState<string>("")
  const [investSuccess, setInvestSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<InvestDto>({
    resolver: zodResolver(InvestDtoSchema),
    defaultValues: { product_id: productId, amount: 0 },
  })

  const amount = watch("amount")
  const minInvest = product ? parseDecimal(product.min_investment) : 0
  const maxInvest = product ? parseDecimal(product.max_investment || "999999999") : 0

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch("/api/products")
        if (!response.ok) throw new Error("Failed to fetch products")

        const data = await response.json()
        const found = data.items.find((p: Product) => p.id === productId)

        if (!found) throw new Error("Product not found")
        setProduct(found)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load product")
      } finally {
        setIsLoading(false)
      }
    }

    fetchProduct()
  }, [productId])

  const onSubmit = async (data: InvestDto) => {
    if (!user) {
      router.push("/auth/login")
      return
    }

    setIsInvesting(true)
    setInvestError("")

    try {
      const response = await fetch("/api/investments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      })

      if (!response.ok) {
        const err = await response.json()
        setInvestError(err.message || "Investment failed")
        return
      }

      setInvestSuccess(true)
      setTimeout(() => router.push("/portfolio"), 2000)
    } catch (err) {
      setInvestError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsInvesting(false)
    }
  }

  if (isLoading) return <div className="text-center py-12">Loading product...</div>
  if (error) return <div className="text-center py-12 text-[color:var(--destructive-500)]">{error}</div>
  if (!product) return <div className="text-center py-12">Product not found</div>

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "low":
        return "badge-success"
      case "moderate":
        return "badge-accent"
      case "high":
        return "badge-destructive"
      default:
        return "badge-accent"
    }
  }

  return (
    <div className="min-h-screen bg-[color:var(--bg)]">
      <header className="border-b border-[color:var(--border)] sticky top-0 z-40 bg-[color:var(--bg)]/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-[color:var(--primary-500)] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Product Info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-3xl font-bold">{product.name}</h1>
                <span className={`${getRiskColor(product.risk_level)}`}>{product.risk_level}</span>
              </div>
              <p className="text-[color:var(--muted)]">{product.description}</p>
            </div>

            {/* Key Details */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Key Details</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-[color:var(--muted)] mb-1">Annual Yield</p>
                  <p className="text-2xl font-bold text-[color:var(--success-500)] tabular-nums">
                    {parseDecimal(product.annual_yield).toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[color:var(--muted)] mb-1">Tenure</p>
                  <p className="text-2xl font-bold tabular-nums">{product.tenure_months} months</p>
                </div>
                <div>
                  <p className="text-sm text-[color:var(--muted)] mb-1">Min. Investment</p>
                  <p className="text-2xl font-bold tabular-nums">{formatCurrency(product.min_investment)}</p>
                </div>
                <div>
                  <p className="text-sm text-[color:var(--muted)] mb-1">Max. Investment</p>
                  <p className="text-2xl font-bold tabular-nums">
                    {product.max_investment ? formatCurrency(product.max_investment) : "Unlimited"}
                  </p>
                </div>
              </div>
            </Card>

            {/* About */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">About This Investment</h3>
              <ul className="space-y-2 text-sm text-[color:var(--muted)]">
                <li className="flex gap-2">
                  <span className="text-[color:var(--success-500)]">✓</span>
                  <span>
                    Backed by {product.investment_type === "bond" ? "government guarantee" : "professional management"}
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-[color:var(--success-500)]">✓</span>
                  <span>Fixed returns with no market volatility</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-[color:var(--success-500)]">✓</span>
                  <span>Flexible investment amount within min/max range</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-[color:var(--success-500)]">✓</span>
                  <span>Easy redemption at maturity</span>
                </li>
              </ul>
            </Card>
          </div>

          {/* Invest Panel */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <h3 className="font-semibold mb-4">Start Investing</h3>

              {investSuccess ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 rounded-full bg-[color:var(--success-500)]/10 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">✓</span>
                  </div>
                  <p className="font-semibold mb-2">Investment Successful!</p>
                  <p className="text-sm text-[color:var(--muted)]">Redirecting to portfolio...</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {investError && (
                    <div className="p-3 rounded-lg bg-[color:var(--destructive-500)]/10 text-[color:var(--destructive-500)] text-sm">
                      {investError}
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium mb-2">Investment Amount</label>
                    <Input
                      type="number"
                      placeholder="Enter amount"
                      {...register("amount", { valueAsNumber: true })}
                      data-testid="invest-amount"
                    />
                    {errors.amount && (
                      <p className="text-xs text-[color:var(--destructive-500)] mt-1">{errors.amount.message}</p>
                    )}
                    <p className="text-xs text-[color:var(--muted)] mt-2">
                      Min {formatCurrency(minInvest)} · Max {formatCurrency(maxInvest)}
                    </p>
                  </div>

                  {amount > 0 && (
                    <div className="p-3 rounded-lg bg-[color:var(--surface-2)]">
                      <p className="text-xs text-[color:var(--muted)] mb-1">Expected Return</p>
                      <p className="font-semibold text-[color:var(--success-500)] tabular-nums">
                        +
                        {formatCurrency(
                          ((amount * parseDecimal(product.annual_yield)) / 100) * (product.tenure_months / 12),
                        )}
                      </p>
                    </div>
                  )}

                  {user ? (
                    <Button type="submit" className="w-full" disabled={isInvesting} data-testid="invest-button">
                      {isInvesting ? "Processing..." : "Invest Now"}
                    </Button>
                  ) : (
                    <Link href="/auth/login" className="block">
                      <Button className="w-full">Sign In to Invest</Button>
                    </Link>
                  )}
                </form>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
