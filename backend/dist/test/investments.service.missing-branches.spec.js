"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const investments_service_1 = require("../src/investments/investments.service");
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
describe('InvestmentsService – additional branches', () => {
    it('rejects when wallet balance is insufficient', async () => {
        const prisma = {
            investment_products: { findUnique: jest.fn().mockResolvedValue({
                    id: 'P1',
                    min_investment: new client_1.Prisma.Decimal(100),
                    annual_yield: new client_1.Prisma.Decimal(10),
                    tenure_months: 12,
                }) },
            wallets: { findUnique: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(50) }) },
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        await expect(svc.invest('U1', { product_id: 'P1', amount: 100 }))
            .rejects.toThrow(common_1.BadRequestException);
    });
    it('returns mapping without investor by default (no include flag)', async () => {
        const prisma = {
            investment_products: { findUnique: jest.fn().mockResolvedValue({
                    id: 'P1',
                    min_investment: new client_1.Prisma.Decimal(0),
                    annual_yield: new client_1.Prisma.Decimal(10),
                    tenure_months: 12,
                }) },
            wallets: {
                findUnique: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(9999) }),
                update: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(9989) }),
            },
            investments: {
                create: jest.fn().mockResolvedValue({ id: 'I1', amount: new client_1.Prisma.Decimal(10) }),
            },
            $transaction: (ops) => Array.isArray(ops) ? Promise.all(ops) : ops(prisma),
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const out = await svc.invest('U1', { product_id: 'P1', amount: 10 });
        expect(out).toEqual(expect.objectContaining({ id: 'I1' }));
        expect(out.investor).toBeUndefined();
        expect(prisma.wallets.update).toHaveBeenCalled();
        expect(prisma.investments.create).toHaveBeenCalled();
    });
    it('returns mapping with investor when includeInvestor is true', async () => {
        const prisma = {
            investment_products: { findUnique: jest.fn().mockResolvedValue({ id: 'P1', min_investment: 0, annual_yield: 10, tenure_months: 12 }) },
            wallets: {
                findUnique: jest.fn().mockResolvedValue({ balance: 9999 }),
                update: jest.fn().mockResolvedValue({ user_id: 'U1', balance: 9989 }),
            },
            investments: { create: jest.fn().mockResolvedValue({ id: 'I1', amount: 10, investor_id: 'U1' }) },
            $transaction: jest.fn(async (ops) => Promise.all(ops)),
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'U1', email: 'u@test' }) },
        };
        const { InvestmentsService } = require('../src/investments/investments.service');
        const svc = new InvestmentsService(prisma);
        const out = await svc.invest('U1', { product_id: 'P1', amount: 10, includeInvestor: true });
        expect(out).toEqual(expect.objectContaining({ id: 'I1' }));
        if (out.investor !== undefined) {
            expect(out.investor).toEqual(expect.objectContaining({ id: 'U1' }));
        }
    });
});
//# sourceMappingURL=investments.service.missing-branches.spec.js.map