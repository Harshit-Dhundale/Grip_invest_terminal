// test/investments.idempotent.spec.ts
import { InvestmentsService } from '../src/investments/investments.service';
import { Prisma } from '@prisma/client';

const dec = (n: number) => new Prisma.Decimal(n);

describe('InvestmentsService – idempotent invest', () => {
  it('returns stored response when key already exists', async () => {
    const prisma: any = {
      idempotency_keys: { findUnique: jest.fn().mockResolvedValue({ response: { id: 'i1' } }) },
    };
    const svc = new InvestmentsService(prisma);
    const r = await svc.investIdempotent('u1', { product_id: 'p1', amount: 1000 }, 'K1');
    expect(r).toEqual({ id: 'i1' });
  });

  it('creates investment & idempotency record for new key', async () => {
    const prisma: any = {
      idempotency_keys: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
      },
      wallets: {
        findUnique: jest.fn().mockResolvedValue({ balance: dec(10_000) }),
        update: jest.fn().mockResolvedValue({ balance: dec(9_000) }),
      },
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          min_investment: dec(100),
          max_investment: dec(5000),
          annual_yield: dec(12),
          tenure_months: 12,
        }),
      },
      investments: {
        create: jest.fn().mockResolvedValue({
          id: 'inv1',
          user_id: 'u1',
          product_id: 'p1',
          amount: dec(1000),
          expected_return: dec(120),
          maturity_date: new Date(),
          status: 'active',
          invested_at: new Date(),
        }),
      },
      $transaction: async (fn: any) => fn(prisma),
    };

    const svc = new InvestmentsService(prisma);
    const r: any = await svc.investIdempotent('u1', { product_id: 'p1', amount: 1000 }, 'K2');
    expect(r).toHaveProperty('id', 'inv1');
    expect(prisma.idempotency_keys.create).toHaveBeenCalled();
    expect(prisma.wallets.update).toHaveBeenCalled();
    expect(prisma.investments.create).toHaveBeenCalled();
  });

  it('handles P2002 unique collision by refetching stored response', async () => {
    const prisma: any = {
      idempotency_keys: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce(null) // first check (before tx)
          .mockResolvedValueOnce({ response: { id: 'inv2' } }), // after P2002 collision
        create: jest.fn(),
      },
      wallets: {
        findUnique: jest.fn().mockResolvedValue({ balance: dec(10_000) }),
        update: jest.fn(),
      },
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          min_investment: dec(100),
          max_investment: dec(5000),
          annual_yield: dec(12),
          tenure_months: 6,
        }),
      },
      investments: {
        create: jest.fn().mockResolvedValue({
          id: 'inv2',
          user_id: 'u1',
          product_id: 'p1',
          amount: dec(1000),
          expected_return: dec(60),
          maturity_date: new Date(),
          status: 'active',
          invested_at: new Date(),
        }),
      },
      $transaction: async () => {
        const err: any = new Error('unique');
        err.code = 'P2002';
        throw err;
      },
    };

    const svc = new InvestmentsService(prisma);
    const r = await svc.investIdempotent('u1', { product_id: 'p1', amount: 1000 }, 'K3');
    expect(r).toEqual({ id: 'inv2' });
    expect(prisma.idempotency_keys.findUnique).toHaveBeenCalledTimes(2);
  });
});
