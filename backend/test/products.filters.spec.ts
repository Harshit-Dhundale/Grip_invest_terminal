import { ProductsService } from '../src/products/products.service';

describe('ProductsService listPaged filters', () => {
  const prisma: any = {
    investment_products: {
      findMany: jest.fn().mockResolvedValue([{ id: 'p1' }]),
      count: jest.fn().mockResolvedValue(1),
    },
    $transaction: (ops: any[]) => Promise.all(ops.map((fn: any) => fn)),
  };

  const ai = { productDescriptionFromFields: jest.fn() } as any;
  const svc = new ProductsService(prisma, ai);

  it('applies type/risk/yield filters and pagination', async () => {
    const r = await svc.listPaged({ investment_type: 'bond', risk_level: 'low', min_yield: 8, max_yield: 12, page: 2, pageSize: 5 } as any);
    expect(r.page).toBe(2);
    expect(r.pageSize).toBe(5);
    expect(r.items.length).toBe(1);
    expect(prisma.investment_products.findMany).toHaveBeenCalled();
  });
});
