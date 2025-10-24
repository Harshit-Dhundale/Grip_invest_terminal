"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const investments_service_1 = require("../src/investments/investments.service");
describe('InvestmentsService – date clamp at month end', () => {
    beforeAll(() => {
        jest.useFakeTimers().setSystemTime(new Date('2024-01-31T10:00:00Z'));
    });
    afterAll(() => jest.useRealTimers());
    it('maturity_date clamps to last day of Feb', async () => {
        const created = {};
        const prisma = {
            investment_products: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'p1',
                    tenure_months: 1,
                    annual_yield: 12,
                    min_investment: 100,
                }),
            },
            wallets: {
                findUnique: jest.fn().mockResolvedValue({ user_id: 'u1', balance: 1000 }),
                update: jest.fn().mockResolvedValue({}),
            },
            investments: {
                create: jest.fn().mockImplementation(({ data }) => {
                    Object.assign(created, data);
                    return Promise.resolve(created);
                }),
            },
            $transaction: (ops) => Array.isArray(ops) ? Promise.all(ops) : ops(prisma),
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const inv = await svc.invest('u1', { product_id: 'p1', amount: 100 });
        expect(inv.maturity_date).toBeInstanceOf(Date);
        expect(inv.maturity_date.getMonth()).toBe(1);
        expect(inv.maturity_date.getDate()).toBeGreaterThanOrEqual(28);
    });
});
//# sourceMappingURL=investments.dateclamp.more.spec.js.map