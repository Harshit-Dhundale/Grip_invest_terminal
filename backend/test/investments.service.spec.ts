// test/investments.service.spec.ts
import { InvestmentsService } from '../src/investments/investments.service';

describe('InvestmentsService', () => {
  const prisma: any = {
    investment_products: { findUnique: jest.fn() },
    wallets: { findUnique: jest.fn(), update: jest.fn() },
    investments: { create: jest.fn() },
    $transaction: (ops: any[]) => Promise.resolve([null, { id: 'inv1' }]),
  };
  const svc = new InvestmentsService(prisma);
  it('rejects below min investment', async () => {
    prisma.investment_products.findUnique.mockResolvedValue({ min_investment: 1000, tenure_months:6, annual_yield:7.5 });
    prisma.wallets.findUnique.mockResolvedValue({ balance: 5000 });
    await expect(svc.invest('u1', { product_id:'p1', amount: 500 })).rejects.toBeTruthy();
  });
});
