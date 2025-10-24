"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const node_crypto_1 = require("node:crypto");
const prisma = new client_1.PrismaClient();
const D = (n) => new client_1.Prisma.Decimal(n);
const uid = () => (0, node_crypto_1.randomUUID)();
const addMonths = (date, months) => {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
};
const expectedReturn = (amount, annualYieldPct, months) => {
    const r = amount * (annualYieldPct / 100) * (months / 12);
    return Number(r.toFixed(2));
};
async function seedAdmin() {
    var _a, _b;
    const adminEmail = ((_b = (_a = process.env.ADMIN_EMAILS) === null || _a === void 0 ? void 0 : _a.split(',')[0]) === null || _b === void 0 ? void 0 : _b.trim()) || 'admin@gripinvest.in';
    const password_hash = await bcryptjs_1.default.hash('Admin@12345', 10);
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
    });
    await prisma.wallets.upsert({
        where: { user_id: admin.id },
        update: {},
        create: {
            id: uid(),
            user_id: admin.id,
            balance: D(100000),
        },
    });
    return admin;
}
async function seedUsers() {
    const rawUsers = [
        {
            first_name: 'Ava',
            last_name: 'Sharma',
            email: 'ava@example.com',
            risk_appetite: 'low',
            balance: 25000,
            password: 'User@12345',
        },
        {
            first_name: 'Rohan',
            last_name: 'Patel',
            email: 'rohan@example.com',
            risk_appetite: 'moderate',
            balance: 60000,
            password: 'User@12345',
        },
        {
            first_name: 'Zara',
            last_name: 'Khan',
            email: 'zara@example.com',
            risk_appetite: 'high',
            balance: 125000,
            password: 'User@12345',
        },
    ];
    const out = [];
    for (const u of rawUsers) {
        const password_hash = await bcryptjs_1.default.hash(u.password, 10);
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
        });
        await prisma.wallets.upsert({
            where: { user_id: user.id },
            update: { balance: D(u.balance) },
            create: {
                id: uid(),
                user_id: user.id,
                balance: D(u.balance),
            },
        });
        out.push({ id: user.id, email: user.email });
    }
    return out;
}
async function seedProducts() {
    const catalog = [
        {
            name: 'Bank FD Plus',
            investment_type: 'fd',
            tenure_months: 6,
            annual_yield: 7.2,
            risk_level: 'low',
            min_investment: 1000,
            description: 'Low-risk FD with 6-month tenure.',
        },
        {
            name: 'Government Bond G-Sec 5Y',
            investment_type: 'bond',
            tenure_months: 60,
            annual_yield: 7.6,
            risk_level: 'low',
            min_investment: 5000,
            description: 'Sovereign-backed bond with stable returns.',
        },
        {
            name: 'Corporate Bond A',
            investment_type: 'bond',
            tenure_months: 12,
            annual_yield: 9.5,
            risk_level: 'moderate',
            min_investment: 5000,
            description: 'Moderate-risk bond with 12-month tenure.',
        },
        {
            name: 'Index ETF Nifty 50',
            investment_type: 'etf',
            tenure_months: 24,
            annual_yield: 10.4,
            risk_level: 'moderate',
            min_investment: 2000,
            description: 'Broad market ETF tracking Nifty 50.',
        },
        {
            name: 'Balanced MF Growth',
            investment_type: 'mf',
            tenure_months: 18,
            annual_yield: 11.0,
            risk_level: 'moderate',
            min_investment: 2000,
            description: 'Balanced mutual fund with equity and debt.',
        },
        {
            name: 'Smallcap MF Momentum',
            investment_type: 'mf',
            tenure_months: 36,
            annual_yield: 16.5,
            risk_level: 'high',
            min_investment: 3000,
            description: 'High-growth smallcap MF with higher volatility.',
        },
        {
            name: 'Thematic ETF Tech',
            investment_type: 'etf',
            tenure_months: 24,
            annual_yield: 14.2,
            risk_level: 'high',
            min_investment: 2500,
            description: 'Tech-focused ETF, sector concentration risk.',
        },
        {
            name: 'Corporate Bond BB+',
            investment_type: 'bond',
            tenure_months: 18,
            annual_yield: 13.5,
            risk_level: 'high',
            min_investment: 5000,
            description: 'Sub-investment grade corporate bond.',
        },
        {
            name: 'Ultra Short Debt Fund',
            investment_type: 'mf',
            tenure_months: 3,
            annual_yield: 6.2,
            risk_level: 'low',
            min_investment: 1000,
            description: 'Short-term parking for surplus cash.',
        },
        {
            name: 'Gold ETF Hedge',
            investment_type: 'etf',
            tenure_months: 12,
            annual_yield: 8.1,
            risk_level: 'moderate',
            min_investment: 1500,
            description: 'Gold hedge against inflation and volatility.',
        },
    ];
    const existing = await prisma.investment_products.findMany({ select: { name: true } });
    const existingNames = new Set(existing.map((p) => p.name));
    for (const p of catalog) {
        if (existingNames.has(p.name))
            continue;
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
        });
    }
    return prisma.investment_products.findMany();
}
async function seedInvestmentsForUsers(users, products) {
    var _a;
    const byName = new Map(products.map((p) => [p.name, p]));
    const pick = (name) => byName.get(name);
    const portfolios = {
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
    };
    for (const u of users) {
        const existingCount = await prisma.investments.count({ where: { user_id: u.id } });
        if (existingCount > 0)
            continue;
        const plan = (_a = portfolios[u.email]) !== null && _a !== void 0 ? _a : [];
        for (const lot of plan) {
            const prod = pick(lot.productName);
            if (!prod)
                continue;
            const invested_at = new Date(Date.now() + lot.investedOffsetDays * 24 * 60 * 60 * 1000);
            const maturity_date = addMonths(invested_at, prod.tenure_months);
            const er = expectedReturn(lot.amount, Number(prod.annual_yield), prod.tenure_months);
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
            });
        }
    }
}
async function seedResetTokens(users) {
    const target = users[0];
    if (!target)
        return;
    const otpPlain = '123456';
    const otpHash = await bcryptjs_1.default.hash(otpPlain, 10);
    const now = new Date();
    const expired = new Date(now.getTime() - 5 * 60 * 1000);
    const valid = new Date(now.getTime() + 10 * 60 * 1000);
    const existing = await prisma.password_reset_tokens.findFirst({
        where: { user_id: target.id },
    });
    if (existing)
        return;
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
    });
}
async function seedLogs(users) {
    var _a, _b, _c, _d, _e, _f;
    const adminEmail = ((_b = (_a = process.env.ADMIN_EMAILS) === null || _a === void 0 ? void 0 : _a.split(',')[0]) === null || _b === void 0 ? void 0 : _b.trim()) || 'admin@gripinvest.in';
    const rows = [
        {
            user_id: null,
            email: null,
            endpoint: '/api/products',
            http_method: client_1.HttpMethod.GET,
            status_code: 200,
            error_message: null,
        },
        {
            user_id: null,
            email: null,
            endpoint: '/api/auth/login',
            http_method: client_1.HttpMethod.POST,
            status_code: 401,
            error_message: 'Invalid credentials',
        },
        {
            user_id: (_d = (_c = users[0]) === null || _c === void 0 ? void 0 : _c.id) !== null && _d !== void 0 ? _d : null,
            email: (_f = (_e = users[0]) === null || _e === void 0 ? void 0 : _e.email) !== null && _f !== void 0 ? _f : null,
            endpoint: '/api/portfolio',
            http_method: client_1.HttpMethod.GET,
            status_code: 200,
            error_message: null,
        },
        {
            user_id: null,
            email: adminEmail,
            endpoint: '/api/wallet/topup',
            http_method: client_1.HttpMethod.POST,
            status_code: 200,
            error_message: null,
        },
    ];
    await prisma.transaction_logs.createMany({
        data: rows.map((r) => ({ ...r })),
        skipDuplicates: true,
    });
}
async function main() {
    await seedAdmin();
    const demoUsers = await seedUsers();
    const products = await seedProducts();
    await seedInvestmentsForUsers(demoUsers, products);
    await seedResetTokens(demoUsers);
    await seedLogs(demoUsers);
    console.log('✅ Seed complete: admin, users, wallets, products, investments, reset tokens, logs.');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => prisma.$disconnect());
//# sourceMappingURL=seed.js.map