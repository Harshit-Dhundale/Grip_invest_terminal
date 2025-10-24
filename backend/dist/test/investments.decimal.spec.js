"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const investments_service_1 = require("../src/investments/investments.service");
const client_1 = require("@prisma/client");
describe('InvestmentsService Decimal math', () => {
    const prisma = {
        investment_products: { findUnique: jest.fn() },
        wallets: { findUnique: jest.fn(), update: jest.fn() },
        investments: { create: jest.fn() },
        $transaction: (ops) => Promise.resolve([null, { id: 'inv1' }]),
    };
    const svc = new investments_service_1.InvestmentsService(prisma);
    it('uses Prisma.Decimal for expected_return and debits wallet precisely', async () => {
        prisma.investment_products.findUnique.mockResolvedValue({
            id: 'p1',
            min_investment: new client_1.Prisma.Decimal(1000),
            annual_yield: new client_1.Prisma.Decimal(9.5),
            tenure_months: 12,
        });
        prisma.wallets.findUnique.mockResolvedValue({ user_id: 'u1', balance: new client_1.Prisma.Decimal(100000) });
        prisma.wallets.update.mockImplementation((arg) => {
            const dec = arg.data.balance.decrement;
            expect(dec.toString()).toBe('5000');
            return Promise.resolve({});
        });
        prisma.investments.create.mockImplementation((arg) => {
            expect(arg.data.expected_return.toString()).toBe('475');
            return Promise.resolve({ id: 'inv1' });
        });
        await svc.invest('u1', { product_id: 'p1', amount: 5000 });
    });
});
//# sourceMappingURL=investments.decimal.spec.js.map