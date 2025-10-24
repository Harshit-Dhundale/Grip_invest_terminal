"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PortfolioService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PortfolioService = class PortfolioService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getInsights(userId) {
        const investments = await this.prisma.investments.findMany({
            where: { user_id: userId, status: 'active' },
            include: { product: true },
        });
        const total = investments.reduce((sum, inv) => sum + Number(inv.amount), 0);
        const byRisk = { low: 0, moderate: 0, high: 0 };
        for (const inv of investments) {
            const rl = inv.product.risk_level;
            byRisk[rl] += Number(inv.amount);
        }
        const pct = {
            low: total ? +(byRisk.low / total * 100).toFixed(1) : 0,
            moderate: total ? +(byRisk.moderate / total * 100).toFixed(1) : 0,
            high: total ? +(byRisk.high / total * 100).toFixed(1) : 0,
        };
        const suggestions = [];
        if (total === 0) {
            suggestions.push('Your portfolio is empty. Start with a low/moderate-risk product to match your risk appetite.');
        }
        else {
            const entries = Object.entries(byRisk);
            const [dominant, amt] = entries.sort((a, b) => b[1] - a[1])[0];
            if (amt / total > 0.6) {
                suggestions.push(`Your portfolio is ${pct[dominant]}% ${dominant}. Consider diversifying into other risk levels.`);
            }
        }
        return {
            totalInvested: +total.toFixed(2),
            allocationPct: pct,
            suggestions,
            positions: investments.map((inv) => ({
                id: inv.id,
                productId: inv.product_id,
                productName: inv.product.name,
                risk: inv.product.risk_level,
                amount: Number(inv.amount),
                expectedReturn: inv.expected_return ? Number(inv.expected_return) : null,
                investedAt: inv.invested_at,
            })),
        };
    }
};
exports.PortfolioService = PortfolioService;
exports.PortfolioService = PortfolioService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PortfolioService);
//# sourceMappingURL=portfolio.service.js.map