"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRight, Zap, Brain, Lock } from "lucide-react"

export default function LandingPage() {
  return (
    <div style={{ backgroundColor: "var(--bg)" }} className="min-h-screen">
      {/* Header */}
      <header
        style={{ borderColor: "var(--border)", backgroundColor: "var(--bg)" }}
        className="border-b sticky top-0 z-50 bg-opacity-80 backdrop-blur"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div style={{ color: "var(--primary-500)" }} className="text-2xl font-bold">
            GripInvest
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/auth/signup">
              <Button>Sign Up</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1
          style={{ backgroundImage: "linear-gradient(to right, var(--primary-500), var(--accent-500))" }}
          className="text-5xl sm:text-6xl font-bold mb-6 bg-clip-text text-transparent"
        >
          Invest smarter with GripInvest
        </h1>
        <p style={{ color: "var(--muted)" }} className="text-xl mb-8 max-w-2xl mx-auto">
          Your trusted partner for intelligent investing. Access curated products, AI-powered insights, and transparent
          returns.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/auth/signup">
            <Button size="lg" className="gap-2">
              Create Account <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/auth/login">
            <Button size="lg" variant="outline">
              Login
            </Button>
          </Link>
        </div>
      </section>

      {/* Value Props */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="p-6">
            <Zap style={{ color: "var(--accent-500)" }} className="w-8 h-8 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Curated Products</h3>
            <p style={{ color: "var(--muted)" }} className="text-sm">
              Handpicked investment opportunities vetted by experts for optimal returns.
            </p>
          </Card>
          <Card className="p-6">
            <Brain style={{ color: "var(--primary-500)" }} className="w-8 h-8 mb-4" />
            <h3 className="text-lg font-semibold mb-2">AI Insights</h3>
            <p style={{ color: "var(--muted)" }} className="text-sm">
              Get personalized recommendations powered by artificial intelligence.
            </p>
          </Card>
          <Card className="p-6">
            <Lock style={{ color: "var(--success-500)" }} className="w-8 h-8 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Secure & Transparent</h3>
            <p style={{ color: "var(--muted)" }} className="text-sm">
              Bank-grade security with complete transparency on all your investments.
            </p>
          </Card>
        </div>
      </section>

      {/* Top Products Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold mb-2">Top Investment Products</h2>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Start your investment journey with our most popular offerings
        </p>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {[
            { name: "Government Bond 2025", type: "Bond", yield: "7.50%", tenure: "12 months", min: "₹1,000" },
            { name: "Growth Mutual Fund", type: "Mutual Fund", yield: "12.50%", tenure: "36 months", min: "₹5,000" },
            { name: "Tech Sector ETF", type: "ETF", yield: "14.25%", tenure: "24 months", min: "₹1,000" },
          ].map((product) => (
            <Card key={product.name} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">{product.name}</h3>
                <span className="badge-accent">{product.type}</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>Yield p.a.</span>
                  <span style={{ color: "var(--success-500)" }} className="font-semibold">
                    {product.yield}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>Tenure</span>
                  <span>{product.tenure}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>Min. Investment</span>
                  <span>{product.min}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Link href="/products">
            <Button variant="outline" className="gap-2 bg-transparent">
              View All Products <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to start investing?</h2>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Join thousands of smart investors who trust GripInvest
        </p>
        <Link href="/auth/signup">
          <Button size="lg" className="gap-2">
            Get Started Now <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ borderColor: "var(--border)" }} className="border-t mt-20 py-8">
        <div style={{ color: "var(--muted)" }} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
          <p>© 2025 GripInvest. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
