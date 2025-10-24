import { InvestmentsService } from '../src/investments/investments.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

describe('InvestmentsService – edges', () => {
  it('rejects below min and above max', async () => {
    const prisma: any = {
      investment_products: { findUnique: jest.fn().mockResolvedValue({
        id: 'P1', min_investment: new Prisma.Decimal(1000), max_investment: new Prisma.Decimal(5000),
        annual_yield: new Prisma.Decimal(10), tenure_months: 12
      }) },
      wallets: { findUnique: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(99999) }) },
    };
    const svc = new InvestmentsService(prisma);

    await expect(svc.invest('U1', { product_id: 'P1', amount: 500 })).rejects.toThrow(BadRequestException);
    await expect(svc.invest('U1', { product_id: 'P1', amount: 6000 })).rejects.toThrow(BadRequestException);
  });

  it('idempotent invest: P2002 unique error -> re-fetch response', async () => {
    const prisma: any = {
      idempotency_keys: {
        findUnique: jest.fn()
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce({ response: { ok: true, id: 'INV1' } }),
      },
      investment_products: { findUnique: jest.fn().mockResolvedValue({
        id: 'P1', min_investment: new Prisma.Decimal(0), annual_yield: new Prisma.Decimal(10), tenure_months: 12
      }) },
      wallets: { findUnique: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(1000) }) },
      $transaction: async (fn: any) => {
        const tx = {
          wallets: { update: jest.fn() },
          investments: { create: jest.fn().mockResolvedValue({ id: 'INV1', user_id: 'U1', product_id: 'P1', amount: new Prisma.Decimal(10), expected_return: new Prisma.Decimal(1), maturity_date: new Date(), status: 'active', invested_at: new Date() }) },
          idempotency_keys: { create: jest.fn().mockRejectedValue({ code: 'P2002' }) },
        };
        return fn(tx);
      },
    };

    const svc = new InvestmentsService(prisma);
    const out = await svc.investIdempotent('U1', { product_id: 'P1', amount: 10 }, 'KEY');
    expect(out).toEqual(expect.objectContaining({ ok: true, id: 'INV1' }));
  });
  it('invest rejects above max_investment when cap present', async () => {
  const prisma: any = {
    investment_products: {
      findUnique: jest.fn().mockResolvedValue({
        id: 'p',
        annual_yield: 10,
        tenure_months: 12,
        min_investment: 0,
        max_investment: 1000,
      }),
    },
    wallets: { findUnique: jest.fn().mockResolvedValue({ balance: 2000 }) },
  };
  const svc = new (require('../src/investments/investments.service').InvestmentsService)(prisma);
  await expect(svc.invest('u', { product_id: 'p', amount: 2001 })).rejects.toThrow();
});

it('invest rejects when wallet balance is insufficient', async () => {
  const prisma: any = {
    investment_products: {
      findUnique: jest.fn().mockResolvedValue({
        id: 'p',
        annual_yield: 10,
        tenure_months: 12,
        min_investment: 0,
      }),
    },
    wallets: { findUnique: jest.fn().mockResolvedValue({ balance: 50 }) },
  };
  const svc = new (require('../src/investments/investments.service').InvestmentsService)(prisma);
  await expect(svc.invest('u', { product_id: 'p', amount: 100 })).rejects.toThrow();
});

});
