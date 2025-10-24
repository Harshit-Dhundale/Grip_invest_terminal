"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const investments_service_1 = require("../src/investments/investments.service");
describe('InvestmentsService', () => {
    const prisma = {
        investment_products: { findUnique: jest.fn() },
        wallets: { findUnique: jest.fn(), update: jest.fn() },
        investments: { create: jest.fn() },
        $transaction: (ops) => Promise.resolve([null, { id: 'inv1' }]),
    };
    const svc = new investments_service_1.InvestmentsService(prisma);
    it('rejects below min investment', async () => {
        prisma.investment_products.findUnique.mockResolvedValue({ min_investment: 1000, tenure_months: 6, annual_yield: 7.5 });
        prisma.wallets.findUnique.mockResolvedValue({ balance: 5000 });
        await expect(svc.invest('u1', { product_id: 'p1', amount: 500 })).rejects.toBeTruthy();
    });
});
//# sourceMappingURL=investments.service.spec.js.map