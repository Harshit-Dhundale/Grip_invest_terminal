// test/products.service.fullcover.spec.ts
import { ProductsService } from '../src/products/products.service';
import { AIService } from '../src/ai/ai.service';

describe('ProductsService – full branch cover', () => {
  const ai: AIService = {
    productDescriptionFromFields: jest.fn(async () => 'AI DESC'),
    recommendProductsByRisk: jest.fn(async (list: any) => list.slice(0, 1)),
  } as any;

  const mkPrisma = () => ({
    investment_products: {
      findMany: jest.fn().mockResolvedValue([{ id: 'P1' }]),
      create: jest.fn().mockResolvedValue({ id: 'PNEW' }),
      findUnique: jest.fn().mockResolvedValue({ id: 'P1' }),
      update: jest.fn().mockResolvedValue({ id: 'P1', name: 'Updated' }),
      delete: jest.fn().mockResolvedValue({ id: 'P1' }),
      count: jest.fn().mockResolvedValue(1),
    },
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'U1', risk_appetite: 'moderate' }) },
    $transaction: async (arr: any[]) => Promise.all(arr.map((f: any) => f)),
  });

  it('create with description passes through without AI call', async () => {
    const prisma = mkPrisma();
    const svc = new ProductsService(prisma as any, ai);
    process.env.ADMIN_EMAILS = 'admin@gripinvest.in';

    await svc.create('admin@gripinvest.in', {
      name: 'Corporate Bond X',
      investment_type: 'bond',
      tenure_months: 12,
      annual_yield: 10,          // number (DTO expects number)
      risk_level: 'low',
      min_investment: 5000,      // REQUIRED in CreateProductDto
      description: 'GIVEN',
    });

    expect((ai.productDescriptionFromFields as any).mock.calls.length).toBe(0);
    expect(prisma.investment_products.create).toHaveBeenCalled();
  });

  it('create without description calls AI', async () => {
    const prisma = mkPrisma();
    const svc = new ProductsService(prisma as any, ai);
    process.env.ADMIN_EMAILS = 'admin@gripinvest.in';

    await svc.create('admin@gripinvest.in', {
      name: 'Corporate Bond Y',
      investment_type: 'bond',
      tenure_months: 12,
      annual_yield: 10,
      risk_level: 'low',
      min_investment: 1000,      // REQUIRED in CreateProductDto
      // no description → triggers AI
    });

    expect(ai.productDescriptionFromFields).toHaveBeenCalled();
    expect(prisma.investment_products.create).toHaveBeenCalled();
  });

  it('update NotFound throws', async () => {
    const prisma = mkPrisma();
    (prisma.investment_products.findUnique as any).mockResolvedValueOnce(null);
    const svc = new ProductsService(prisma as any, ai);
    process.env.ADMIN_EMAILS = 'admin@gripinvest.in';
    await expect(svc.update('admin@gripinvest.in', 'BAD', { name: 'x' })).rejects.toThrow();
  });

  it('remove and recommend hit branches', async () => {
    const prisma = mkPrisma();
    const svc = new ProductsService(prisma as any, ai);
    process.env.ADMIN_EMAILS = 'admin@gripinvest.in';

    await svc.remove('admin@gripinvest.in', 'P1');
    expect(prisma.investment_products.delete).toHaveBeenCalled();

    const rec = await svc.recommendForUser('U1');
    expect(rec).toHaveLength(1);
    expect(ai.recommendProductsByRisk).toHaveBeenCalled();
  });

  it('listPaged hits min/max yield and sort', async () => {
    const prisma = mkPrisma();
    const svc = new ProductsService(prisma as any, ai);
    await svc.listPaged({
      page: 1, pageSize: 5,
      sortBy: 'created_at', sortDir: 'asc',
      min_yield: 8, max_yield: 12,
    } as any);
    expect(prisma.investment_products.findMany).toHaveBeenCalled();
    expect(prisma.investment_products.count).toHaveBeenCalled();
  });
it('recommendForUser falls back to moderate appetite when user not found', async () => {
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue(null) },
    investment_products: { findMany: jest.fn().mockResolvedValue([]) },
  };
  const ai = { recommendProductsByRisk: jest.fn().mockReturnValue([]) } as any;
  const svc = new (require('../src/products/products.service').ProductsService)(prisma, ai);
  await svc.recommendForUser('U');
  expect(ai.recommendProductsByRisk).toHaveBeenCalledWith([], 'moderate');
});
it('recommendForUser defaults to moderate when user missing', async () => {
  const prisma: any = { users: { findUnique: jest.fn().mockResolvedValue(null) }, investment_products: { findMany: jest.fn().mockResolvedValue([]) } };
  const ai = { recommendProductsByRisk: jest.fn().mockReturnValue([]) } as any;
  const { ProductsService } = require('../src/products/products.service');
  const svc = new ProductsService(prisma, ai);
  await svc.recommendForUser('U');
  expect(ai.recommendProductsByRisk).toHaveBeenCalledWith([], 'moderate');
});

});
