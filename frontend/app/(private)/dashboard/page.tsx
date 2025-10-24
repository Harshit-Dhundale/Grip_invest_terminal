'use client'

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TrendingUp, Wallet, Activity, Target, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { formatCurrency } from "@/lib/zod-schemas"
import { TopupWallet } from "@/components/wallet/topup-wallet" // ⟵ added

interface DashboardData {
  totalInvested: number
  totalExpectedReturn: number
  activeInvestments: number
  walletBalance: string
  insights: {
    note: string
  }
  recentInvestments: Array<{
    id: string
    product: { name: string }
    amount: string
    expected_return: string
    invested_at: string
  }>
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>("")

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [portfolioRes, walletRes] = await Promise.all([
          fetch("/api/investments/portfolio", { credentials: "include" }),
          fetch("/api/wallet", { credentials: "include" }),
        ])

        if (!portfolioRes.ok || !walletRes.ok) {
          throw new Error("Failed to fetch data")
        }

        const portfolio = await portfolioRes.json()
        const wallet = await walletRes.json()

        setData({
          totalInvested: portfolio.totalInvested,
          totalExpectedReturn: portfolio.totalExpectedReturn,
          activeInvestments: portfolio.items.filter((i: any) => i.status === "active").length,
          walletBalance: wallet.balance,
          insights: portfolio.insights,
          recentInvestments: portfolio.items.slice(0, 5),
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (error) {
    return <div className="text-center py-12 text-[color:var(--destructive-500)]">{error}</div>
  }

  if (!data) {
    return <div className="text-center py-12">No data available</div>
  }

  const kpis = [
    {
      label: "Total Invested",
      value: formatCurrency(data.totalInvested),
      icon: Target,
      delta: "+5.2%",
      positive: true,
    },
    {
      label: "Expected Return",
      value: formatCurrency(data.totalExpectedReturn),
      icon: TrendingUp,
      delta: "+12.5%",
      positive: true,
    },
    {
      label: "Active Investments",
      value: data.activeInvestments.toString(),
      icon: Activity,
      delta: "+2",
      positive: true,
    },
    {
      label: "Wallet Balance",
      value: formatCurrency(data.walletBalance),
      icon: Wallet,
      delta: "-₹2,500",
      positive: false,
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-[color:var(--muted)]">Welcome back! Here's an overview of your investments.</p>
      </div>

      {/* KPIs */}
      <div className="grid md:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Card key={kpi.label} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-[color:var(--muted)] mb-1">{kpi.label}</p>
                  <p className="text-2xl font-bold tabular-nums">{kpi.value}</p>
                </div>
                <Icon className="w-5 h-5 text-[color:var(--primary-500)]" />
              </div>
              <div className="flex items-center gap-1 text-sm">
                {kpi.positive ? (
                  <ArrowUpRight className="w-4 h-4 text-[color:var(--success-500)]" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-[color:var(--destructive-500)]" />
                )}
                <span
                  className={kpi.positive ? "text-[color:var(--success-500)]" : "text-[color:var(--destructive-500)]"}
                >
                  {kpi.delta}
                </span>
              </div>
            </Card>
          )
        })}
      </div>

      {/* AI Insights & Wallet */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 p-6">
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

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Wallet</h3>
          <p className="text-sm text-[color:var(--muted)] mb-2">Available Balance</p>
          <p className="text-2xl font-bold tabular-nums mb-4">{formatCurrency(data.walletBalance)}</p>

          {/* Render the Top-up control here */}
          <TopupWallet />
        </Card>
      </div>

      {/* Recent Investments */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Recent Investments</h3>
          <Link href="/portfolio" className="text-sm text-[color:var(--primary-500)] hover:underline">
            View All
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[color:var(--border)]">
                <th className="text-left py-3 px-4 font-medium text-[color:var(--muted)]">Product</th>
                <th className="text-right py-3 px-4 font-medium text-[color:var(--muted)]">Amount</th>
                <th className="text-right py-3 px-4 font-medium text-[color:var(--muted)]">Expected Return</th>
                <th className="text-right py-3 px-4 font-medium text-[color:var(--muted)]">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.recentInvestments.map((inv) => (
                <tr key={inv.id} className="border-b border-[color:var(--border)] hover:bg-[color:var(--surface-2)]">
                  <td className="py-3 px-4">{inv.product.name}</td>
                  <td className="text-right py-3 px-4 tabular-nums font-medium">{formatCurrency(inv.amount)}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-[color:var(--success-500)]">
                    +{formatCurrency(inv.expected_return)}
                  </td>
                  <td className="text-right py-3 px-4 text-[color:var(--muted)]">
                    {new Date(inv.invested_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Quick Actions</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <Link href="/products">
            <Button variant="outline" className="w-full bg-transparent">
              Browse Products
            </Button>
          </Link>
          <Link href="/portfolio">
            <Button variant="outline" className="w-full bg-transparent">
              View Portfolio
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}
