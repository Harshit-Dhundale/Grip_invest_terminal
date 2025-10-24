"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const investments_service_1 = require("../src/investments/investments.service");
const client_1 = require("@prisma/client");
const common_1 = require("@nestjs/common");
describe('InvestmentsService – complete branch coverage', () => {
    it('invest() – product not found', async () => {
        const prisma = {
            investment_products: { findUnique: jest.fn().mockResolvedValue(null) },
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        await expect(svc.invest('u1', { product_id: 'p-missing', amount: 1000 })).rejects.toThrow(common_1.NotFoundException);
    });
    it('invest() – amount above max_investment', async () => {
        const prisma = {
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    min_investment: new client_1.Prisma.Decimal(100),
                    max_investment: new client_1.Prisma.Decimal(5000),
                    annual_yield: new client_1.Prisma.Decimal(10),
                    tenure_months: 12,
                }),
            },
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        await expect(svc.invest('u1', { product_id: 'p1', amount: 10000 })).rejects.toThrow('Above max investment');
    });
    it('invest() – insufficient wallet balance', async () => {
        const prisma = {
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    min_investment: new client_1.Prisma.Decimal(100),
                    max_investment: null,
                    annual_yield: new client_1.Prisma.Decimal(10),
                    tenure_months: 12,
                }),
            },
            wallets: { findUnique: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(50) }) },
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        await expect(svc.invest('u1', { product_id: 'p1', amount: 1000 })).rejects.toThrow('Insufficient balance');
    });
    it('invest() – success with array $transaction', async () => {
        const prisma = {
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    min_investment: new client_1.Prisma.Decimal(100),
                    max_investment: null,
                    annual_yield: new client_1.Prisma.Decimal(10),
                    tenure_months: 12,
                }),
            },
            wallets: {
                findUnique: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(5000) }),
                update: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(4000) }),
            },
            investments: {
                create: jest.fn().mockResolvedValue({
                    id: 'inv1',
                    user_id: 'u1',
                    product_id: 'p1',
                    amount: new client_1.Prisma.Decimal(1000),
                    expected_return: new client_1.Prisma.Decimal(100),
                }),
            },
            $transaction: jest.fn(async (ops) => Promise.all(ops)),
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const result = await svc.invest('u1', { product_id: 'p1', amount: 1000 });
        expect(result.id).toBe('inv1');
        expect(prisma.$transaction).toHaveBeenCalled();
    });
    it('investIdempotent() – rethrows non-P2002 error', async () => {
        const prisma = {
            idempotency_keys: { findUnique: jest.fn().mockResolvedValue(null) },
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    min_investment: new client_1.Prisma.Decimal(0),
                    annual_yield: new client_1.Prisma.Decimal(10),
                    tenure_months: 12,
                }),
            },
            wallets: { findUnique: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(5000) }) },
            $transaction: jest.fn().mockRejectedValue(new Error('Database error')),
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        await expect(svc.investIdempotent('u1', { product_id: 'p1', amount: 100 }, 'key-err')).rejects.toThrow('Database error');
    });
    it('investIdempotent() – P2002 with response.response returns it', async () => {
        const p2002 = Object.assign({}, { code: 'P2002', message: 'Unique' });
        const prisma = {
            idempotency_keys: {
                findUnique: jest.fn()
                    .mockResolvedValueOnce(null)
                    .mockResolvedValueOnce({ response: { id: 'inv-cached' } }),
            },
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    min_investment: new client_1.Prisma.Decimal(0),
                    annual_yield: new client_1.Prisma.Decimal(10),
                    tenure_months: 12,
                }),
            },
            wallets: { findUnique: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(5000) }) },
            $transaction: jest.fn().mockRejectedValue(p2002),
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const result = await svc.investIdempotent('u1', { product_id: 'p1', amount: 100 }, 'key-race');
        expect(result).toEqual({ id: 'inv-cached' });
    });
});
//# sourceMappingURL=investments.service.complete.spec.js.map