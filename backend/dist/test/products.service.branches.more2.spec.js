"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const products_service_1 = require("../src/products/products.service");
const client_1 = require("@prisma/client");
describe('ProductsService – admin success branches', () => {
    it('create generates description when not provided', async () => {
        process.env.ADMIN_EMAILS = 'admin@test.com';
        const prisma = {
            investment_products: {
                create: jest.fn().mockImplementation(({ data }) => ({ id: 'P1', ...data })),
            },
        };
        const ai = {
            productDescriptionFromFields: jest.fn().mockResolvedValue('ai-desc'),
        };
        const svc = new products_service_1.ProductsService(prisma, ai);
        const dto = {
            name: 'Bond A',
            investment_type: 'bond',
            tenure_months: 12,
            annual_yield: new client_1.Prisma.Decimal(9),
            risk_level: 'low',
        };
        const out = await svc.create('admin@test.com', dto);
        expect(ai.productDescriptionFromFields).toHaveBeenCalled();
        expect(out.description).toBe('ai-desc');
        expect(prisma.investment_products.create).toHaveBeenCalled();
    });
    it('update leaves description unchanged when not provided (no AI on update)', async () => {
        process.env.ADMIN_EMAILS = 'admin@test.com';
        const existing = {
            id: 'P1',
            name: 'Bond A',
            investment_type: 'bond',
            tenure_months: 12,
            annual_yield: new client_1.Prisma.Decimal(9),
            risk_level: 'low',
            description: 'already',
        };
        const prisma = {
            investment_products: {
                findUnique: jest.fn().mockResolvedValue(existing),
                update: jest.fn().mockImplementation(({ data }) => ({ ...existing, ...data })),
            },
        };
        const ai = { productDescriptionFromFields: jest.fn() };
        const svc = new products_service_1.ProductsService(prisma, ai);
        const out = await svc.update('admin@test.com', 'P1', {});
        expect(out.description).toBe('already');
        expect(ai.productDescriptionFromFields).not.toHaveBeenCalled();
    });
});
//# sourceMappingURL=products.service.branches.more2.spec.js.map