import { InvestmentsService } from '../src/investments/investments.service';

describe('InvestmentsService – date clamp at month end', () => {
  beforeAll(() => {
    jest.useFakeTimers().setSystemTime(new Date('2024-01-31T10:00:00Z'));
  });
  afterAll(() => jest.useRealTimers());

  it('maturity_date clamps to last day of Feb', async () => {
    const created: any = {};
    const prisma: any = {
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          tenure_months: 1,
          annual_yield: 12,       // number is fine; service wraps in Decimal
          min_investment: 100,
        }),
      },
      wallets: {
        findUnique: jest.fn().mockResolvedValue({ user_id: 'u1', balance: 1000 }),
        update: jest.fn().mockResolvedValue({}),
      },
      investments: {
        create: jest.fn().mockImplementation(({ data }) => {
          Object.assign(created, data);
          return Promise.resolve(created);
        }),
      },
      $transaction: (ops: any) => Array.isArray(ops) ? Promise.all(ops) : ops(prisma),
    };

    const svc = new InvestmentsService(prisma);
    const inv = await svc.invest('u1', { product_id: 'p1', amount: 100 }) as any;

    expect(inv.maturity_date).toBeInstanceOf(Date);
    expect(inv.maturity_date.getMonth()).toBe(1);      // February
    expect(inv.maturity_date.getDate()).toBeGreaterThanOrEqual(28); // 28 or 29 (leap year)
  });
});
