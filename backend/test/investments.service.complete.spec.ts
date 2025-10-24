// Complete coverage for investments.service.ts
import { InvestmentsService } from '../src/investments/investments.service';
import { Prisma } from '@prisma/client';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('InvestmentsService – complete branch coverage', () => {
  it('invest() – product not found', async () => {
    const prisma: any = {
      investment_products: { findUnique: jest.fn().mockResolvedValue(null) },
    };
    const svc = new InvestmentsService(prisma);
    await expect(svc.invest('u1', { product_id: 'p-missing', amount: 1000 })).rejects.toThrow(NotFoundException);
  });

  it('invest() – amount above max_investment', async () => {
    const prisma: any = {
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          min_investment: new Prisma.Decimal(100),
          max_investment: new Prisma.Decimal(5000),
          annual_yield: new Prisma.Decimal(10),
          tenure_months: 12,
        }),
      },
    };
    const svc = new InvestmentsService(prisma);
    await expect(svc.invest('u1', { product_id: 'p1', amount: 10000 })).rejects.toThrow('Above max investment');
  });

  it('invest() – insufficient wallet balance', async () => {
    const prisma: any = {
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          min_investment: new Prisma.Decimal(100),
          max_investment: null,
          annual_yield: new Prisma.Decimal(10),
          tenure_months: 12,
        }),
      },
      wallets: { findUnique: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(50) }) },
    };
    const svc = new InvestmentsService(prisma);
    await expect(svc.invest('u1', { product_id: 'p1', amount: 1000 })).rejects.toThrow('Insufficient balance');
  });

  it('invest() – success with array $transaction', async () => {
    const prisma: any = {
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          min_investment: new Prisma.Decimal(100),
          max_investment: null,
          annual_yield: new Prisma.Decimal(10),
          tenure_months: 12,
        }),
      },
      wallets: {
        findUnique: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(5000) }),
        update: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(4000) }),
      },
      investments: {
        create: jest.fn().mockResolvedValue({
          id: 'inv1',
          user_id: 'u1',
          product_id: 'p1',
          amount: new Prisma.Decimal(1000),
          expected_return: new Prisma.Decimal(100),
        }),
      },
      $transaction: jest.fn(async (ops: any[]) => Promise.all(ops)),
    };
    const svc = new InvestmentsService(prisma);
    const result = await svc.invest('u1', { product_id: 'p1', amount: 1000 });
    expect(result.id).toBe('inv1');
    expect(prisma.$transaction).toHaveBeenCalled();
  });

  it('investIdempotent() – rethrows non-P2002 error', async () => {
    const prisma: any = {
      idempotency_keys: { findUnique: jest.fn().mockResolvedValue(null) },
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          min_investment: new Prisma.Decimal(0),
          annual_yield: new Prisma.Decimal(10),
          tenure_months: 12,
        }),
      },
      wallets: { findUnique: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(5000) }) },
      $transaction: jest.fn().mockRejectedValue(new Error('Database error')),
    };
    const svc = new InvestmentsService(prisma);
    await expect(svc.investIdempotent('u1', { product_id: 'p1', amount: 100 }, 'key-err')).rejects.toThrow(
      'Database error',
    );
  });

  it('investIdempotent() – P2002 with response.response returns it', async () => {
    const p2002 = Object.assign({}, { code: 'P2002', message: 'Unique' });
    const prisma: any = {
      idempotency_keys: {
        findUnique: jest.fn()
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce({ response: { id: 'inv-cached' } }),
      },
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          min_investment: new Prisma.Decimal(0),
          annual_yield: new Prisma.Decimal(10),
          tenure_months: 12,
        }),
      },
      wallets: { findUnique: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(5000) }) },
      $transaction: jest.fn().mockRejectedValue(p2002),
    };
    const svc = new InvestmentsService(prisma);
    const result = await svc.investIdempotent('u1', { product_id: 'p1', amount: 100 }, 'key-race');
    expect(result).toEqual({ id: 'inv-cached' });
  });
});
