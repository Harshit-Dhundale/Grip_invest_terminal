"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const products_service_1 = require("../src/products/products.service");
const common_1 = require("@nestjs/common");
describe('ProductsService – admin guard + update not-found', () => {
    const ai = { productDescriptionFromFields: jest.fn().mockResolvedValue('desc') };
    it('remove → forbidden for non-admin', async () => {
        process.env.ADMIN_EMAILS = 'admin@test.com';
        const prisma = { investment_products: { delete: jest.fn() } };
        const svc = new products_service_1.ProductsService(prisma, ai);
        await expect(svc.remove('user@test.com', 'pid')).rejects.toBeInstanceOf(common_1.ForbiddenException);
    });
    it('update → NotFoundException when product missing', async () => {
        process.env.ADMIN_EMAILS = 'admin@test.com';
        const prisma = {
            investment_products: {
                findUnique: jest.fn().mockResolvedValue(null),
            },
        };
        const svc = new products_service_1.ProductsService(prisma, ai);
        await expect(svc.update('admin@test.com', 'pid', { description: 'x' }))
            .rejects.toBeInstanceOf(common_1.NotFoundException);
    });
    it('create is forbidden for non-admin (isAdmin false branch)', async () => {
        process.env.ADMIN_EMAILS = '';
        const prisma = { investment_products: { create: jest.fn() } };
        const { ProductsService } = require('../src/products/products.service');
        const svc = new ProductsService(prisma, {});
        await expect(svc.create('user@test.com', { name: 'N', investment_type: 'bond', tenure_months: 12, annual_yield: '10', risk_level: 'low' })).rejects.toThrow();
    });
});
//# sourceMappingURL=products.service.admin.more.spec.js.map