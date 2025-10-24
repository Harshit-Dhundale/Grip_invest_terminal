import { InvestmentsService } from '../src/investments/investments.service';
import { Prisma } from '@prisma/client';

describe('InvestmentsService Decimal math', () => {
  const prisma: any = {
    investment_products: { findUnique: jest.fn() },
    wallets: { findUnique: jest.fn(), update: jest.fn() },
    investments: { create: jest.fn() },
    $transaction: (ops: any[]) => Promise.resolve([null, { id: 'inv1' }]),
  };
  const svc = new InvestmentsService(prisma);

  it('uses Prisma.Decimal for expected_return and debits wallet precisely', async () => {
    prisma.investment_products.findUnique.mockResolvedValue({
      id: 'p1',
      min_investment: new Prisma.Decimal(1000),
      annual_yield: new Prisma.Decimal(9.5),
      tenure_months: 12,
    });
    prisma.wallets.findUnique.mockResolvedValue({ user_id: 'u1', balance: new Prisma.Decimal(100000) });
    prisma.wallets.update.mockImplementation((arg: any) => {
      // decrement should be a Decimal (stringified ok)
      const dec = arg.data.balance.decrement;
      expect(dec.toString()).toBe('5000');
      return Promise.resolve({});
    });
    prisma.investments.create.mockImplementation((arg: any) => {
      // expected_return should be Decimal: 5000 * 0.095 * 1 = 475
      expect(arg.data.expected_return.toString()).toBe('475');
      return Promise.resolve({ id: 'inv1' });
    });

    await svc.invest('u1', { product_id: 'p1', amount: 5000 });
  });
});
