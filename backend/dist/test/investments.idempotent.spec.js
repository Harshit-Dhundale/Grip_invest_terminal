"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const investments_service_1 = require("../src/investments/investments.service");
const client_1 = require("@prisma/client");
const dec = (n) => new client_1.Prisma.Decimal(n);
describe('InvestmentsService – idempotent invest', () => {
    it('returns stored response when key already exists', async () => {
        const prisma = {
            idempotency_keys: { findUnique: jest.fn().mockResolvedValue({ response: { id: 'i1' } }) },
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const r = await svc.investIdempotent('u1', { product_id: 'p1', amount: 1000 }, 'K1');
        expect(r).toEqual({ id: 'i1' });
    });
    it('creates investment & idempotency record for new key', async () => {
        const prisma = {
            idempotency_keys: {
                findUnique: jest.fn().mockResolvedValue(null),
                create: jest.fn(),
            },
            wallets: {
                findUnique: jest.fn().mockResolvedValue({ balance: dec(10000) }),
                update: jest.fn().mockResolvedValue({ balance: dec(9000) }),
            },
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    min_investment: dec(100),
                    max_investment: dec(5000),
                    annual_yield: dec(12),
                    tenure_months: 12,
                }),
            },
            investments: {
                create: jest.fn().mockResolvedValue({
                    id: 'inv1',
                    user_id: 'u1',
                    product_id: 'p1',
                    amount: dec(1000),
                    expected_return: dec(120),
                    maturity_date: new Date(),
                    status: 'active',
                    invested_at: new Date(),
                }),
            },
            $transaction: async (fn) => fn(prisma),
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const r = await svc.investIdempotent('u1', { product_id: 'p1', amount: 1000 }, 'K2');
        expect(r).toHaveProperty('id', 'inv1');
        expect(prisma.idempotency_keys.create).toHaveBeenCalled();
        expect(prisma.wallets.update).toHaveBeenCalled();
        expect(prisma.investments.create).toHaveBeenCalled();
    });
    it('handles P2002 unique collision by refetching stored response', async () => {
        const prisma = {
            idempotency_keys: {
                findUnique: jest
                    .fn()
                    .mockResolvedValueOnce(null)
                    .mockResolvedValueOnce({ response: { id: 'inv2' } }),
                create: jest.fn(),
            },
            wallets: {
                findUnique: jest.fn().mockResolvedValue({ balance: dec(10000) }),
                update: jest.fn(),
            },
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    min_investment: dec(100),
                    max_investment: dec(5000),
                    annual_yield: dec(12),
                    tenure_months: 6,
                }),
            },
            investments: {
                create: jest.fn().mockResolvedValue({
                    id: 'inv2',
                    user_id: 'u1',
                    product_id: 'p1',
                    amount: dec(1000),
                    expected_return: dec(60),
                    maturity_date: new Date(),
                    status: 'active',
                    invested_at: new Date(),
                }),
            },
            $transaction: async () => {
                const err = new Error('unique');
                err.code = 'P2002';
                throw err;
            },
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const r = await svc.investIdempotent('u1', { product_id: 'p1', amount: 1000 }, 'K3');
        expect(r).toEqual({ id: 'inv2' });
        expect(prisma.idempotency_keys.findUnique).toHaveBeenCalledTimes(2);
    });
});
//# sourceMappingURL=investments.idempotent.spec.js.map