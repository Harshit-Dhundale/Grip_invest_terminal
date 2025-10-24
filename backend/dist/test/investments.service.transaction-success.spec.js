"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const investments_service_1 = require("../src/investments/investments.service");
describe('InvestmentsService – transaction success path', () => {
    it('investIdempotent() throws when wallet has insufficient balance', async () => {
        const prisma = {
            idempotency_keys: {
                findUnique: jest.fn().mockResolvedValue(null),
            },
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    min_investment: new client_1.Prisma.Decimal(100),
                    annual_yield: new client_1.Prisma.Decimal(12),
                    tenure_months: 12,
                }),
            },
            wallets: {
                findUnique: jest.fn().mockResolvedValue({
                    user_id: 'u1',
                    balance: new client_1.Prisma.Decimal(50),
                }),
            },
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        await expect(svc.investIdempotent('u1', { product_id: 'p1', amount: 1000 }, 'key1')).rejects.toThrow('Insufficient balance');
    });
    it('investIdempotent() completes transaction and returns result', async () => {
        const prisma = {
            idempotency_keys: {
                findUnique: jest.fn().mockResolvedValue(null),
                create: jest.fn().mockResolvedValue({}),
            },
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    min_investment: new client_1.Prisma.Decimal(100),
                    max_investment: new client_1.Prisma.Decimal(5000),
                    annual_yield: new client_1.Prisma.Decimal(12),
                    tenure_months: 12,
                }),
            },
            wallets: {
                findUnique: jest.fn().mockResolvedValue({
                    user_id: 'u1',
                    balance: new client_1.Prisma.Decimal(5000),
                }),
                update: jest.fn().mockResolvedValue({
                    user_id: 'u1',
                    balance: new client_1.Prisma.Decimal(4000),
                }),
            },
            investments: {
                create: jest.fn().mockResolvedValue({
                    id: 'inv1',
                    user_id: 'u1',
                    product_id: 'p1',
                    amount: new client_1.Prisma.Decimal(1000),
                    expected_return: new client_1.Prisma.Decimal(1120),
                    maturity_date: new Date('2026-10-20'),
                    status: 'active',
                    invested_at: new Date(),
                }),
            },
            $transaction: jest.fn(async (callback) => {
                const tx = {
                    wallets: prisma.wallets,
                    investments: prisma.investments,
                    idempotency_keys: prisma.idempotency_keys,
                };
                return await callback(tx);
            }),
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const result = await svc.investIdempotent('u1', { product_id: 'p1', amount: 1000 }, 'unique-key-123');
        expect(prisma.$transaction).toHaveBeenCalled();
        expect(result).toEqual(expect.objectContaining({
            id: 'inv1',
            user_id: 'u1',
            product_id: 'p1',
            amount: expect.any(Object),
        }));
        expect(prisma.wallets.update).toHaveBeenCalledWith(expect.objectContaining({
            where: { user_id: 'u1' },
            data: { balance: { decrement: expect.anything() } },
        }));
        expect(prisma.investments.create).toHaveBeenCalled();
        expect(prisma.idempotency_keys.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                key: 'unique-key-123',
                user_id: 'u1',
                response: expect.any(Object),
            }),
        }));
    });
});
//# sourceMappingURL=investments.service.transaction-success.spec.js.map