"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const investments_service_1 = require("../src/investments/investments.service");
const client_1 = require("@prisma/client");
describe('InvestmentsService portfolio (Decimal-safe totals)', () => {
    const prisma = {
        investments: {
            findMany: jest.fn().mockResolvedValue([
                { amount: new client_1.Prisma.Decimal(1000), expected_return: new client_1.Prisma.Decimal(120), invested_at: new Date(), product: {} },
                { amount: new client_1.Prisma.Decimal(2500.25), expected_return: new client_1.Prisma.Decimal(200.75), invested_at: new Date(), product: {} },
            ]),
        },
    };
    const svc = new investments_service_1.InvestmentsService(prisma);
    it('sums with Prisma.Decimal and returns numbers', async () => {
        const r = await svc.portfolio('u1');
        expect(r.totalInvested).toBeCloseTo(3500.25, 2);
        expect(r.totalExpectedReturn).toBeCloseTo(320.75, 2);
        expect(Array.isArray(r.items)).toBe(true);
    });
    it('handles null expected_return in items', async () => {
        const prisma = {
            investments: {
                findMany: jest.fn().mockResolvedValue([
                    { amount: new client_1.Prisma.Decimal(1000), expected_return: null, product: {} },
                    { amount: new client_1.Prisma.Decimal(2000), expected_return: new client_1.Prisma.Decimal(200), product: {} },
                ]),
            },
        };
        const svc = new investments_service_1.InvestmentsService(prisma);
        const r = await svc.portfolio('u1');
        expect(r.totalExpectedReturn).toBe(200);
    });
});
//# sourceMappingURL=investments.portfolio.spec.js.map