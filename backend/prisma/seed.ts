// prisma/seed.ts
import { PrismaClient, Prisma, HttpMethod, InvestmentStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'
// If TypeScript complains, keep this import; otherwise you may use global crypto.randomUUID()
import { randomUUID } from 'node:crypto'

const prisma = new PrismaClient()

/** Helpers */
const D = (n: number | string) => new Prisma.Decimal(n)
const uid = () => randomUUID()
const addMonths = (date: Date, months: number) => {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d
}
const expectedReturn = (amount: number, annualYieldPct: number, months: number) => {
  const r = amount * (annualYieldPct / 100) * (months / 12)
  return Number(r.toFixed(2))
}

async function seedAdmin() {
  const adminEmail =
    process.env.ADMIN_EMAILS?.split(',')[0]?.trim() || 'admin@gripinvest.in'
  const password_hash = await bcrypt.hash('Admin@12345', 10)

  const admin = await prisma.users.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      id: uid(),
      first_name: 'Grip',
      last_name: 'Admin',
      email: adminEmail,
      password_hash,
      risk_appetite: 'moderate',
    },
  })

  await prisma.wallets.upsert({
    where: { user_id: admin.id },
    update: {},
    create: {
      id: uid(),
      user_id: admin.id,
      balance: D(100000),
    },
  })

  return admin
}

async function seedUsers() {
  const rawUsers = [
    {
      first_name: 'Ava',
      last_name: 'Sharma',
      email: 'ava@example.com',
      risk_appetite: 'low' as const,
      balance: 25000,
      password: 'User@12345',
    },
    {
      first_name: 'Rohan',
      last_name: 'Patel',
      email: 'rohan@example.com',
      risk_appetite: 'moderate' as const,
      balance: 60000,
      password: 'User@12345',
    },
    {
      first_name: 'Zara',
      last_name: 'Khan',
      email: 'zara@example.com',
      risk_appetite: 'high' as const,
      balance: 125000,
      password: 'User@12345',
    },
  ]

  const out: { id: string; email: string }[] = []
  for (const u of rawUsers) {
    const password_hash = await bcrypt.hash(u.password, 10)
    const user = await prisma.users.upsert({
      where: { email: u.email },
      update: { risk_appetite: u.risk_appetite },
      create: {
        id: uid(),
        first_name: u.first_name,
        last_name: u.last_name,
        email: u.email,
        password_hash,
        risk_appetite: u.risk_appetite,
      },
    })

    await prisma.wallets.upsert({
      where: { user_id: user.id },
      update: { balance: D(u.balance) },
      create: {
        id: uid(),
        user_id: user.id,
        balance: D(u.balance),
      },
    })

    out.push({ id: user.id, email: user.email })
  }

  return out
}

async function seedProducts() {
  const catalog = [
    // Low risk
    {
      name: 'Bank FD Plus',
      investment_type: 'fd' as const,
      tenure_months: 6,
      annual_yield: 7.2,
      risk_level: 'low' as const,
      min_investment: 1000,
      description: 'Low-risk FD with 6-month tenure.',
    },
    {
      name: 'Government Bond G-Sec 5Y',
      investment_type: 'bond' as const,
      tenure_months: 60,
      annual_yield: 7.6,
      risk_level: 'low' as const,
      min_investment: 5000,
      description: 'Sovereign-backed bond with stable returns.',
    },

    // Moderate risk
    {
      name: 'Corporate Bond A',
      investment_type: 'bond' as const,
      tenure_months: 12,
      annual_yield: 9.5,
      risk_level: 'moderate' as const,
      min_investment: 5000,
      description: 'Moderate-risk bond with 12-month tenure.',
    },
    {
      name: 'Index ETF Nifty 50',
      investment_type: 'etf' as const,
      tenure_months: 24,
      annual_yield: 10.4,
      risk_level: 'moderate' as const,
      min_investment: 2000,
      description: 'Broad market ETF tracking Nifty 50.',
    },
    {
      name: 'Balanced MF Growth',
      investment_type: 'mf' as const,
      tenure_months: 18,
      annual_yield: 11.0,
      risk_level: 'moderate' as const,
      min_investment: 2000,
      description: 'Balanced mutual fund with equity and debt.',
    },

    // High risk
    {
      name: 'Smallcap MF Momentum',
      investment_type: 'mf' as const,
      tenure_months: 36,
      annual_yield: 16.5,
      risk_level: 'high' as const,
      min_investment: 3000,
      description: 'High-growth smallcap MF with higher volatility.',
    },
    {
      name: 'Thematic ETF Tech',
      investment_type: 'etf' as const,
      tenure_months: 24,
      annual_yield: 14.2,
      risk_level: 'high' as const,
      min_investment: 2500,
      description: 'Tech-focused ETF, sector concentration risk.',
    },
    {
      name: 'Corporate Bond BB+',
      investment_type: 'bond' as const,
      tenure_months: 18,
      annual_yield: 13.5,
      risk_level: 'high' as const,
      min_investment: 5000,
      description: 'Sub-investment grade corporate bond.',
    },

    // Others / short-term
    {
      name: 'Ultra Short Debt Fund',
      investment_type: 'mf' as const,
      tenure_months: 3,
      annual_yield: 6.2,
      risk_level: 'low' as const,
      min_investment: 1000,
      description: 'Short-term parking for surplus cash.',
    },
    {
      name: 'Gold ETF Hedge',
      investment_type: 'etf' as const,
      tenure_months: 12,
      annual_yield: 8.1,
      risk_level: 'moderate' as const,
      min_investment: 1500,
      description: 'Gold hedge against inflation and volatility.',
    },
  ]

  // Prevent duplicates by name on re-run
  const existing = await prisma.investment_products.findMany({ select: { name: true } })
  const existingNames = new Set(existing.map((p) => p.name))

  for (const p of catalog) {
    if (existingNames.has(p.name)) continue
    await prisma.investment_products.create({
      data: {
        id: uid(),
        name: p.name,
        investment_type: p.investment_type,
        tenure_months: p.tenure_months,
        annual_yield: D(p.annual_yield),
        risk_level: p.risk_level,
        min_investment: D(p.min_investment),
        description: p.description,
      },
    })
  }

  return prisma.investment_products.findMany()
}

async function seedInvestmentsForUsers(users: { id: string; email: string }[], products: any[]) {
  // Organize products by risk/type for nicer portfolios
  const byName = new Map(products.map((p) => [p.name, p]))
  const pick = (name: string) => byName.get(name)

  type Plan = {
    productName: string
    amount: number
    status: InvestmentStatus
    investedOffsetDays: number
  }

  const portfolios: Record<string, Plan[]> = {
    'ava@example.com': [
      { productName: 'Bank FD Plus', amount: 5000, status: 'active', investedOffsetDays: -10 },
      { productName: 'Government Bond G-Sec 5Y', amount: 10000, status: 'active', investedOffsetDays: -40 },
      { productName: 'Ultra Short Debt Fund', amount: 3000, status: 'matured', investedOffsetDays: -120 },
    ],
    'rohan@example.com': [
      { productName: 'Corporate Bond A', amount: 15000, status: 'active', investedOffsetDays: -15 },
      { productName: 'Index ETF Nifty 50', amount: 10000, status: 'active', investedOffsetDays: -60 },
      { productName: 'Gold ETF Hedge', amount: 8000, status: 'cancelled', investedOffsetDays: -5 },
    ],
    'zara@example.com': [
      { productName: 'Smallcap MF Momentum', amount: 25000, status: 'active', investedOffsetDays: -30 },
      { productName: 'Thematic ETF Tech', amount: 20000, status: 'active', investedOffsetDays: -25 },
      { productName: 'Corporate Bond BB+', amount: 15000, status: 'matured', investedOffsetDays: -400 },
    ],
  }

  for (const u of users) {
    const existingCount = await prisma.investments.count({ where: { user_id: u.id } })
    if (existingCount > 0) continue

    const plan = portfolios[u.email] ?? []
    for (const lot of plan) {
      const prod = pick(lot.productName)
      if (!prod) continue

      const invested_at = new Date(Date.now() + lot.investedOffsetDays * 24 * 60 * 60 * 1000)
      const maturity_date = addMonths(invested_at, prod.tenure_months)
      const er = expectedReturn(lot.amount, Number(prod.annual_yield), prod.tenure_months)

      await prisma.investments.create({
        data: {
          id: uid(),
          user_id: u.id,
          product_id: prod.id,
          amount: D(lot.amount),
          invested_at,
          status: lot.status,
          expected_return: D(er),
          maturity_date,
        },
      })
    }
  }
}

async function seedResetTokens(users: { id: string; email: string }[]) {
  const target = users[0]
  if (!target) return

  // Add one expired + one valid example
  const otpPlain = '123456'
  const otpHash = await bcrypt.hash(otpPlain, 10)

  const now = new Date()
  const expired = new Date(now.getTime() - 5 * 60 * 1000) // 5 mins ago
  const valid = new Date(now.getTime() + 10 * 60 * 1000) // +10 mins

  // Avoid spamming duplicates
  const existing = await prisma.password_reset_tokens.findFirst({
    where: { user_id: target.id },
  })
  if (existing) return

  await prisma.password_reset_tokens.createMany({
    data: [
      {
        id: uid(),
        user_id: target.id,
        otp_hash: otpHash,
        expires_at: expired,
        used_at: null,
        attempt_count: 3,
      },
      {
        id: uid(),
        user_id: target.id,
        otp_hash: otpHash,
        expires_at: valid,
        used_at: null,
        attempt_count: 0,
      },
    ],
    skipDuplicates: true,
  })
}

async function seedLogs(users: { id: string; email: string }[]) {
  const adminEmail =
    process.env.ADMIN_EMAILS?.split(',')[0]?.trim() || 'admin@gripinvest.in'

  const rows = [
    {
      user_id: null,
      email: null,
      endpoint: '/api/products',
      http_method: HttpMethod.GET,
      status_code: 200,
      error_message: null,
    },
    {
      user_id: null,
      email: null,
      endpoint: '/api/auth/login',
      http_method: HttpMethod.POST,
      status_code: 401,
      error_message: 'Invalid credentials',
    },
    {
      user_id: users[0]?.id ?? null,
      email: users[0]?.email ?? null,
      endpoint: '/api/portfolio',
      http_method: HttpMethod.GET,
      status_code: 200,
      error_message: null,
    },
    {
      user_id: null,
      email: adminEmail,
      endpoint: '/api/wallet/topup',
      http_method: HttpMethod.POST,
      status_code: 200,
      error_message: null,
    },
  ]

  await prisma.transaction_logs.createMany({
    data: rows.map((r) => ({ ...r })),
    skipDuplicates: true,
  })
}

async function main() {
  // Admin + demo users + wallets
  await seedAdmin()
  const demoUsers = await seedUsers()

  // Products
  const products = await seedProducts()

  // Investments for users (if none exist)
  await seedInvestmentsForUsers(demoUsers, products)

  // Optional: password reset tokens for first demo user
  await seedResetTokens(demoUsers)

  // A few tx logs to make the logs page non-empty
  await seedLogs(demoUsers)

  console.log('✅ Seed complete: admin, users, wallets, products, investments, reset tokens, logs.')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => prisma.$disconnect())
