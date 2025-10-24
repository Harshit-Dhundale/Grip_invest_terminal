"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const products_service_1 = require("../src/products/products.service");
const ai_service_1 = require("../src/ai/ai.service");
describe('ProductsService', () => {
    const prisma = { investment_products: { create: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn() } };
    const svc = new products_service_1.ProductsService(prisma, new ai_service_1.AIService());
    it('lists products', async () => {
        prisma.investment_products.findMany.mockResolvedValue([{ name: 'A' }]);
        const res = await svc.list();
        expect(res.length).toBe(1);
    });
    it('update throws NotFound when product missing', async () => {
        process.env.ADMIN_EMAILS = 'admin@test.com';
        const prisma = { investment_products: { findUnique: jest.fn().mockResolvedValue(null) } };
        const svc = new (require('../src/products/products.service').ProductsService)(prisma, {});
        await expect(svc.update('admin@test.com', 'P1', {})).rejects.toThrow();
    });
    it('update throws NotFound when product does not exist', async () => {
        process.env.ADMIN_EMAILS = 'admin@test.com';
        const prisma = { investment_products: { findUnique: jest.fn().mockResolvedValue(null) } };
        const { ProductsService } = require('../src/products/products.service');
        const svc = new ProductsService(prisma, {});
        await expect(svc.update('admin@test.com', 'P1', {})).rejects.toThrow();
    });
});
//# sourceMappingURL=products.service.spec.js.map