// test/products.service.spec.ts
import { ProductsService } from '../src/products/products.service';
import { AIService } from '../src/ai/ai.service';

describe('ProductsService', () => {
  const prisma: any = { investment_products: { create: jest.fn(), findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn() } };
  const svc = new ProductsService(prisma, new AIService());
  it('lists products', async () => {
    prisma.investment_products.findMany.mockResolvedValue([{ name: 'A' }]);
    const res = await svc.list();
    expect(res.length).toBe(1);
  });
  it('update throws NotFound when product missing', async () => {
  process.env.ADMIN_EMAILS = 'admin@test.com';
  const prisma: any = { investment_products: { findUnique: jest.fn().mockResolvedValue(null) } };
  const svc = new (require('../src/products/products.service').ProductsService)(prisma, {} as any);
  await expect(svc.update('admin@test.com', 'P1', {} as any)).rejects.toThrow();
});
it('update throws NotFound when product does not exist', async () => {
  process.env.ADMIN_EMAILS = 'admin@test.com';
  const prisma: any = { investment_products: { findUnique: jest.fn().mockResolvedValue(null) } };
  const { ProductsService } = require('../src/products/products.service');
  const svc = new ProductsService(prisma, {} as any);
  await expect(svc.update('admin@test.com','P1',{} as any)).rejects.toThrow();
});



});
