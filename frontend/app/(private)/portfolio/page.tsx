"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { formatCurrency, parseDecimal, type PortfolioResponse } from "@/lib/zod-schemas"
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function PortfolioPage() {
  const [data, setData] = useState<PortfolioResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>("")

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const response = await fetch("/api/investments/portfolio", { credentials: "include" })
        if (!response.ok) throw new Error("Failed to fetch portfolio")

        const portfolio = await response.json()
        setData(portfolio)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load portfolio")
      } finally {
        setIsLoading(false)
      }
    }

    fetchPortfolio()
  }, [])

  if (isLoading) return <div className="text-center py-12">Loading portfolio...</div>
  if (error) return <div className="text-center py-12 text-[color:var(--destructive-500)]">{error}</div>
  if (!data) return <div className="text-center py-12">No portfolio data</div>

  const chartColors = ["#7C83FF", "#22D3EE", "#10B981", "#F59E0B", "#EF4444", "#A855F7"]

  // Prepare allocation data
  const allocationData = data.items.map((item) => ({
    name: item.product.name,
    value: parseDecimal(item.amount),
  }))

  // Prepare risk split data
  const riskData = Object.entries(data.insights.riskSplit).map(([risk, amount]) => ({
    name: risk.charAt(0).toUpperCase() + risk.slice(1),
    value: amount,
  }))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Portfolio</h1>
        <p className="text-[color:var(--muted)]">View your investment allocation and performance</p>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-6">
          <p className="text-sm text-[color:var(--muted)] mb-2">Total Invested</p>
          <p className="text-2xl font-bold tabular-nums">{formatCurrency(data.totalInvested)}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-[color:var(--muted)] mb-2">Expected Return</p>
          <p className="text-2xl font-bold tabular-nums text-[color:var(--success-500)]">
            +{formatCurrency(data.totalExpectedReturn)}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-[color:var(--muted)] mb-2">Active Investments</p>
          <p className="text-2xl font-bold">{data.items.filter((i) => i.status === "active").length}</p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Allocation by Product</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={allocationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {allocationData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={riskData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--muted)" />
              <YAxis stroke="var(--muted)" />
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
              <Bar dataKey="value" fill="#7C83FF" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* AI Insights */}
      {data.insights.note && (
        <Card className="p-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[color:var(--primary-500)]/10 flex items-center justify-center flex-shrink-0">
              <span className="text-[color:var(--primary-500)] font-bold">✨</span>
            </div>
            <div>
              <h3 className="font-semibold mb-2">AI Insights</h3>
              <p className="text-[color:var(--muted)] text-sm">{data.insights.note}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Investments Table */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Your Investments</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[color:var(--border)]">
                <th className="text-left py-3 px-4 font-medium text-[color:var(--muted)]">Product</th>
                <th className="text-right py-3 px-4 font-medium text-[color:var(--muted)]">Amount</th>
                <th className="text-right py-3 px-4 font-medium text-[color:var(--muted)]">Expected Return</th>
                <th className="text-left py-3 px-4 font-medium text-[color:var(--muted)]">Status</th>
                <th className="text-right py-3 px-4 font-medium text-[color:var(--muted)]">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item, idx) => (
                <tr
                  key={item.id}
                  className={`border-b border-[color:var(--border)] ${idx % 2 === 0 ? "bg-[color:var(--surface-2)]/30" : ""}`}
                >
                  <td className="py-3 px-4 font-medium">{item.product.name}</td>
                  <td className="text-right py-3 px-4 tabular-nums">{formatCurrency(item.amount)}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-[color:var(--success-500)]">
                    +{formatCurrency(item.expected_return || "0")}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.status === "active" ? "badge-success" : "badge-accent"
                      }`}
                    >
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </span>
                  </td>
                  <td className="text-right py-3 px-4 text-[color:var(--muted)]">
                    {new Date(item.invested_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
