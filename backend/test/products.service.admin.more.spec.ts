import { ProductsService } from '../src/products/products.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

describe('ProductsService – admin guard + update not-found', () => {
  const ai = { productDescriptionFromFields: jest.fn().mockResolvedValue('desc') } as any;

  it('remove → forbidden for non-admin', async () => {
    process.env.ADMIN_EMAILS = 'admin@test.com';
    const prisma: any = { investment_products: { delete: jest.fn() } };
    const svc = new ProductsService(prisma, ai);
    await expect(svc.remove('user@test.com', 'pid')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('update → NotFoundException when product missing', async () => {
    process.env.ADMIN_EMAILS = 'admin@test.com';
    const prisma: any = {
      investment_products: {
        findUnique: jest.fn().mockResolvedValue(null),
      },
    };
    const svc = new ProductsService(prisma, ai);
    await expect(svc.update('admin@test.com', 'pid', { description: 'x' }))
      .rejects.toBeInstanceOf(NotFoundException);
  });

  it('create is forbidden for non-admin (isAdmin false branch)', async () => {
  process.env.ADMIN_EMAILS = '';
  const prisma: any = { investment_products: { create: jest.fn() } };
  const { ProductsService } = require('../src/products/products.service');
  const svc = new ProductsService(prisma, {} as any);
  await expect(svc.create('user@test.com', { name:'N', investment_type:'bond', tenure_months:12, annual_yield:'10', risk_level:'low' } as any)).rejects.toThrow();
});



});
