"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatCurrency, parseDecimal, type Product } from "@/lib/zod-schemas"

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>("")

  // Filters
  const [type, setType] = useState<string>("")
  const [risk, setRisk] = useState<string>("")
  const [minYield, setMinYield] = useState<string>("")
  const [maxYield, setMaxYield] = useState<string>("")
  const [sortBy, setSortBy] = useState<string>("annual_yield")
  const [sortDir, setSortDir] = useState<string>("desc")

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true)
      try {
        const params = new URLSearchParams()
        if (type) params.append("investment_type", type)
        if (risk) params.append("risk_level", risk)
        if (minYield) params.append("min_yield", minYield)
        if (maxYield) params.append("max_yield", maxYield)
        params.append("sortBy", sortBy)
        params.append("sortDir", sortDir)

        const response = await fetch(`/api/products?${params.toString()}`)
        if (!response.ok) throw new Error("Failed to fetch")

        const data = await response.json()
        setProducts(data.items || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load products")
      } finally {
        setIsLoading(false)
      }
    }

    fetchProducts()
  }, [type, risk, minYield, maxYield, sortBy, sortDir])

  const getRiskBadgeColor = (risk: string) => {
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Investment Products</h1>
              <p className="text-[color:var(--muted)]">
                Explore our curated selection of investment opportunities
              </p>
            </div>
            {/* ← Back button removed */}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <h3 className="font-semibold mb-4">Filters</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Product Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="input-base text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="bond">Bond</option>
                    <option value="fd">Fixed Deposit</option>
                    <option value="mf">Mutual Fund</option>
                    <option value="etf">ETF</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Risk Level
                  </label>
                  <select
                    value={risk}
                    onChange={(e) => setRisk(e.target.value)}
                    className="input-base text-sm"
                  >
                    <option value="">All Levels</option>
                    <option value="low">Low</option>
                    <option value="moderate">Moderate</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Yield Range (%)
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={minYield}
                      onChange={(e) => setMinYield(e.target.value)}
                      className="text-sm"
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      value={maxYield}
                      onChange={(e) => setMaxYield(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="input-base text-sm"
                  >
                    <option value="annual_yield">Yield</option>
                    <option value="tenure_months">Tenure</option>
                    <option value="created_at">Newest</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Order
                  </label>
                  <select
                    value={sortDir}
                    onChange={(e) => setSortDir(e.target.value)}
                    className="input-base text-sm"
                  >
                    <option value="desc">Highest First</option>
                    <option value="asc">Lowest First</option>
                  </select>
                </div>
              </div>
            </Card>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="text-center py-12">Loading products...</div>
            ) : error ? (
              <div className="text-center py-12 text-[color:var(--destructive-500)]">
                {error}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12 text-[color:var(--muted)]">
                No products found
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {products.map((product) => (
                  <Link key={product.id} href={`/products/${product.id}`}>
                    <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="font-semibold flex-1">{product.name}</h3>
                        <span
                          className={`${getRiskBadgeColor(
                            product.risk_level
                          )} ml-2`}
                        >
                          {product.risk_level}
                        </span>
                      </div>

                      <p className="text-sm text-[color:var(--muted)] mb-4 line-clamp-2">
                        {product.description}
                      </p>

                      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                        <div>
                          <p className="text-[color:var(--muted)] text-xs mb-1">
                            Yield p.a.
                          </p>
                          <p className="font-semibold text-[color:var(--success-500)] tabular-nums">
                            {parseDecimal(product.annual_yield).toFixed(2)}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[color:var(--muted)] text-xs mb-1">
                            Tenure
                          </p>
                          <p className="font-semibold">
                            {product.tenure_months} months
                          </p>
                        </div>
                        <div>
                          <p className="text-[color:var(--muted)] text-xs mb-1">
                            Min. Investment
                          </p>
                          <p className="font-semibold tabular-nums">
                            {formatCurrency(product.min_investment)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[color:var(--muted)] text-xs mb-1">
                            Max. Investment
                          </p>
                          <p className="font-semibold tabular-nums">
                            {product.max_investment
                              ? formatCurrency(product.max_investment)
                              : "Unlimited"}
                          </p>
                        </div>
                      </div>

                      <Button className="w-full" size="sm">
                        Invest Now
                      </Button>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
