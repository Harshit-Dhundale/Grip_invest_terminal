"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const investments_service_1 = require("../src/investments/investments.service");
describe('InvestmentsService – portfolio return shape (final mapping)', () => {
    it('returns { totalInvested, totalExpectedReturn, items }', async () => {
        const prisma = {
            investments: {
                findMany: jest.fn().mockResolvedValue([
                    { amount: '100', expected_return: '10', product: {} },
                    { amount: '50', expected_return: '5', product: {} },
                ]),
            },
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const out = await svc.portfolio('u1');
        expect(out).toHaveProperty('totalInvested');
        expect(out).toHaveProperty('totalExpectedReturn');
        expect(Array.isArray(out.items)).toBe(true);
    });
    it('portfolio maps investments even when expected_return is null', async () => {
        const prisma = {
            investments: {
                findMany: jest.fn().mockResolvedValue([
                    { id: 'i1', amount: 100, expected_return: null, product: { risk_level: 'low' } },
                ]),
            },
        };
        const svc = new (require('../src/investments/investments.service').InvestmentsService)(prisma);
        const out = await svc.portfolio('u');
        expect(out.items).toEqual(expect.arrayContaining([expect.objectContaining({ id: 'i1' })]));
        expect(out.totalInvested).toBe(100);
        expect(out.totalExpectedReturn).toBe(0);
    });
});
//# sourceMappingURL=investments.portfolio.shape.more.spec.js.map