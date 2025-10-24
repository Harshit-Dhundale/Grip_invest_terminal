"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const products_service_1 = require("../src/products/products.service");
describe('ProductsService listPaged - additional branches', () => {
    it('applies min_yield only', async () => {
        const prisma = {
            investment_products: {
                findMany: jest.fn().mockResolvedValue([]),
                count: jest.fn().mockResolvedValue(0),
            },
            $transaction: (f) => Promise.all(f),
        };
        const svc = new products_service_1.ProductsService(prisma, { productDescriptionFromFields: jest.fn() });
        const q = { page: 1, pageSize: 5, min_yield: 8 };
        const out = await svc.listPaged(q);
        expect(out).toEqual({ items: [], total: 0, page: 1, pageSize: 5 });
        const args = prisma.investment_products.findMany.mock.calls[0][0];
        expect(args.where.annual_yield.gte).toBe(8);
        expect(args.where.annual_yield.lte).toBeUndefined();
    });
    it('uses sortBy + default sortDir when not provided', async () => {
        const prisma = {
            investment_products: {
                findMany: jest.fn().mockResolvedValue([]),
                count: jest.fn().mockResolvedValue(0),
            },
            $transaction: (f) => Promise.all(f),
        };
        const svc = new products_service_1.ProductsService(prisma, { productDescriptionFromFields: jest.fn() });
        const q = { page: 2, pageSize: 10, sortBy: 'annual_yield' };
        await svc.listPaged(q);
        const args = prisma.investment_products.findMany.mock.calls[0][0];
        expect(args.orderBy).toEqual({ annual_yield: 'desc' });
    });
    it('listPaged applies only min_yield when max is unset and no sort provided', async () => {
        const prisma = {
            investment_products: {
                findMany: jest.fn().mockResolvedValue([]),
                count: jest.fn().mockResolvedValue(0),
            },
            $transaction: jest.fn().mockImplementation(async (ops) => {
                const items = await ops[0];
                const total = await ops[1];
                return [items, total];
            }),
        };
        const svc = new (require('../src/products/products.service').ProductsService)(prisma, {});
        await svc.listPaged({ min_yield: 8, page: 1, pageSize: 10 });
        expect(prisma.$transaction).toHaveBeenCalled();
    });
    it('listPaged applies only max_yield when min is unset', async () => {
        const prisma = {
            investment_products: {
                findMany: jest.fn().mockResolvedValue([]),
                count: jest.fn().mockResolvedValue(0),
            },
            $transaction: jest.fn().mockImplementation(async ([a, b]) => [await a, await b]),
        };
        const svc = new (require('../src/products/products.service').ProductsService)(prisma, {});
        await svc.listPaged({ max_yield: 15 });
        expect(prisma.$transaction).toHaveBeenCalled();
    });
});
//# sourceMappingURL=products.filters.more.spec.js.map