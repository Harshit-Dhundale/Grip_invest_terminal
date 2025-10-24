// test/products.service.branches.more2.spec.ts
import { ProductsService } from '../src/products/products.service';
import { Prisma } from '@prisma/client';

describe('ProductsService – admin success branches', () => {
  it('create generates description when not provided', async () => {
    process.env.ADMIN_EMAILS = 'admin@test.com';

    const prisma: any = {
      investment_products: {
        create: jest.fn().mockImplementation(({ data }) => ({ id: 'P1', ...data })),
      },
    };

    const ai = {
      productDescriptionFromFields: jest.fn().mockResolvedValue('ai-desc'),
    } as any;

    const svc = new ProductsService(prisma, ai);

    const dto = {
      name: 'Bond A',
      investment_type: 'bond',
      tenure_months: 12,
      annual_yield: new Prisma.Decimal(9),
      risk_level: 'low',
      // description intentionally omitted to trigger AI
    } as any;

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
      annual_yield: new Prisma.Decimal(9),
      risk_level: 'low',
      description: 'already',
    };

    const prisma: any = {
      investment_products: {
        findUnique: jest.fn().mockResolvedValue(existing),
        update: jest.fn().mockImplementation(({ data }) => ({ ...existing, ...data })),
      },
    };

    const ai = { productDescriptionFromFields: jest.fn() } as any;
    const svc = new ProductsService(prisma, ai);

    const out = await svc.update('admin@test.com', 'P1', {}); // no description -> unchanged
    expect(out.description).toBe('already');
    expect(ai.productDescriptionFromFields).not.toHaveBeenCalled();
  });
});
