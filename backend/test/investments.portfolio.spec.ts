import { InvestmentsService } from '../src/investments/investments.service';
import { Prisma } from '@prisma/client';

describe('InvestmentsService portfolio (Decimal-safe totals)', () => {
  const prisma: any = {
    investments: {
      findMany: jest.fn().mockResolvedValue([
        { amount: new Prisma.Decimal(1000), expected_return: new Prisma.Decimal(120), invested_at: new Date(), product: {} },
        { amount: new Prisma.Decimal(2500.25), expected_return: new Prisma.Decimal(200.75), invested_at: new Date(), product: {} },
      ]),
    },
  };
  const svc = new InvestmentsService(prisma);

  it('sums with Prisma.Decimal and returns numbers', async () => {
    const r = await svc.portfolio('u1');
    expect(r.totalInvested).toBeCloseTo(3500.25, 2);
    expect(r.totalExpectedReturn).toBeCloseTo(320.75, 2);
    expect(Array.isArray(r.items)).toBe(true);
  });

  it('handles null expected_return in items', async () => {
    const prisma: any = {
      investments: {
        findMany: jest.fn().mockResolvedValue([
          { amount: new Prisma.Decimal(1000), expected_return: null, product: {} },
          { amount: new Prisma.Decimal(2000), expected_return: new Prisma.Decimal(200), product: {} },
        ]),
      },
    };
    const svc = new InvestmentsService(prisma);
    const r = await svc.portfolio('u1');
    expect(r.totalExpectedReturn).toBe(200);
  });
});
