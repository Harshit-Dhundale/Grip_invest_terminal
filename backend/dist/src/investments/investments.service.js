"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestmentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const crypto = __importStar(require("crypto"));
function decimal(v) {
    return v instanceof client_1.Prisma.Decimal ? v : new client_1.Prisma.Decimal(v);
}
function calcExpectedReturn(amount, annualYieldPct, tenureMonths) {
    const rate = annualYieldPct.div(100);
    const time = new client_1.Prisma.Decimal(tenureMonths).div(12);
    return amount.mul(rate).mul(time);
}
function addMonths(d, months) {
    const base = new Date(d);
    const y = base.getFullYear();
    const m = base.getMonth();
    const targetMonthIndex = m + months;
    const targetYear = y + Math.floor(targetMonthIndex / 12);
    const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
    const lastDay = new Date(targetYear, normalizedMonth + 1, 0).getDate();
    const day = Math.min(base.getDate(), lastDay);
    const out = new Date(base.getTime());
    out.setFullYear(targetYear, normalizedMonth, day);
    return out;
}
let InvestmentsService = class InvestmentsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async invest(userId, dto) {
        var _a;
        const product = await this.prisma.investment_products.findUnique({
            where: { id: dto.product_id },
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const amount = decimal(dto.amount);
        const min = decimal((_a = product.min_investment) !== null && _a !== void 0 ? _a : 0);
        if (amount.lessThan(min))
            throw new common_1.BadRequestException('Below min investment');
        if (product.max_investment) {
            const max = decimal(product.max_investment);
            if (amount.greaterThan(max))
                throw new common_1.BadRequestException('Above max investment');
        }
        const wallet = await this.prisma.wallets.findUnique({ where: { user_id: userId } });
        if (!wallet || decimal(wallet.balance).lessThan(amount)) {
            throw new common_1.BadRequestException('Insufficient balance');
        }
        const expected = calcExpectedReturn(amount, decimal(product.annual_yield), product.tenure_months);
        const maturity = addMonths(new Date(), product.tenure_months);
        return this.prisma
            .$transaction([
            this.prisma.wallets.update({
                where: { user_id: userId },
                data: { balance: { decrement: amount } },
            }),
            this.prisma.investments.create({
                data: {
                    id: crypto.randomUUID(),
                    user_id: userId,
                    product_id: product.id,
                    amount,
                    expected_return: expected,
                    maturity_date: maturity,
                    status: 'active',
                },
            }),
        ])
            .then(([, inv]) => inv);
    }
    async investIdempotent(userId, dto, key) {
        var _a;
        const existing = await this.prisma.idempotency_keys.findUnique({ where: { key } });
        if (existing && existing.response) {
            return existing.response;
        }
        const product = await this.prisma.investment_products.findUnique({
            where: { id: dto.product_id },
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        const amount = decimal(dto.amount);
        const min = decimal((_a = product.min_investment) !== null && _a !== void 0 ? _a : 0);
        if (amount.lessThan(min))
            throw new common_1.BadRequestException('Below min investment');
        if (product.max_investment) {
            const max = decimal(product.max_investment);
            if (amount.greaterThan(max))
                throw new common_1.BadRequestException('Above max investment');
        }
        const wallet = await this.prisma.wallets.findUnique({ where: { user_id: userId } });
        if (!wallet || decimal(wallet.balance).lessThan(amount)) {
            throw new common_1.BadRequestException('Insufficient balance');
        }
        const expected = calcExpectedReturn(amount, decimal(product.annual_yield), product.tenure_months);
        const maturity = addMonths(new Date(), product.tenure_months);
        try {
            const result = await this.prisma.$transaction(async (tx) => {
                await tx.wallets.update({
                    where: { user_id: userId },
                    data: { balance: { decrement: amount } },
                });
                const inv = await tx.investments.create({
                    data: {
                        id: crypto.randomUUID(),
                        user_id: userId,
                        product_id: product.id,
                        amount,
                        expected_return: expected,
                        maturity_date: maturity,
                        status: 'active',
                    },
                });
                const response = {
                    id: inv.id,
                    user_id: inv.user_id,
                    product_id: inv.product_id,
                    amount: inv.amount,
                    expected_return: inv.expected_return,
                    maturity_date: inv.maturity_date,
                    status: inv.status,
                    invested_at: inv.invested_at,
                };
                await tx.idempotency_keys.create({
                    data: {
                        id: crypto.randomUUID(),
                        key,
                        user_id: userId,
                        endpoint: '/api/investments',
                        http_method: 'POST',
                        status_code: 200,
                        response,
                    },
                });
                return response;
            });
            return result;
        }
        catch (err) {
            if (err && err.code === 'P2002') {
                const again = await this.prisma.idempotency_keys.findUnique({ where: { key } });
                if (again === null || again === void 0 ? void 0 : again.response)
                    return again.response;
            }
            throw err;
        }
    }
    async portfolio(userId) {
        const list = await this.prisma.investments.findMany({
            where: { user_id: userId },
            include: { product: true },
            orderBy: { invested_at: 'desc' },
        });
        const total = list.reduce((acc, i) => acc.add(decimal(i.amount)), new client_1.Prisma.Decimal(0));
        const expectedTotal = list.reduce((acc, i) => { var _a; return acc.add(decimal((_a = i.expected_return) !== null && _a !== void 0 ? _a : 0)); }, new client_1.Prisma.Decimal(0));
        return {
            totalInvested: Number(total.toFixed(2)),
            totalExpectedReturn: Number(expectedTotal.toFixed(2)),
            items: list,
        };
    }
};
exports.InvestmentsService = InvestmentsService;
exports.InvestmentsService = InvestmentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InvestmentsService);
//# sourceMappingURL=investments.service.js.map