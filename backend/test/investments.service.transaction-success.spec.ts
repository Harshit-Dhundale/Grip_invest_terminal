// test/investments.service.transaction-success.spec.ts
// Cover the successful transaction return path (line 178)

import { Prisma } from '@prisma/client';
import { InvestmentsService } from '../src/investments/investments.service';

describe('InvestmentsService – transaction success path', () => {
  it('investIdempotent() throws when wallet has insufficient balance', async () => {
    const prisma: any = {
      idempotency_keys: {
        findUnique: jest.fn().mockResolvedValue(null),
      },
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          min_investment: new Prisma.Decimal(100),
          annual_yield: new Prisma.Decimal(12),
          tenure_months: 12,
        }),
      },
      wallets: {
        findUnique: jest.fn().mockResolvedValue({
          user_id: 'u1',
          balance: new Prisma.Decimal(50), // Insufficient for 1000 investment
        }),
      },
    };

    const svc = new InvestmentsService(prisma);

    await expect(
      svc.investIdempotent('u1', { product_id: 'p1', amount: 1000 }, 'key1'),
    ).rejects.toThrow('Insufficient balance');
  });

  it('investIdempotent() completes transaction and returns result', async () => {
    const prisma: any = {
      idempotency_keys: {
        findUnique: jest.fn().mockResolvedValue(null), // No existing key
        create: jest.fn().mockResolvedValue({}),
      },
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1',
          min_investment: new Prisma.Decimal(100),
          max_investment: new Prisma.Decimal(5000),
          annual_yield: new Prisma.Decimal(12),
          tenure_months: 12,
        }),
      },
      wallets: {
        findUnique: jest.fn().mockResolvedValue({
          user_id: 'u1',
          balance: new Prisma.Decimal(5000),
        }),
        update: jest.fn().mockResolvedValue({
          user_id: 'u1',
          balance: new Prisma.Decimal(4000),
        }),
      },
      investments: {
        create: jest.fn().mockResolvedValue({
          id: 'inv1',
          user_id: 'u1',
          product_id: 'p1',
          amount: new Prisma.Decimal(1000),
          expected_return: new Prisma.Decimal(1120),
          maturity_date: new Date('2026-10-20'),
          status: 'active',
          invested_at: new Date(),
        }),
      },
      // Mock $transaction to actually execute the callback
      $transaction: jest.fn(async (callback: any) => {
        // Create a mock transaction context
        const tx = {
          wallets: prisma.wallets,
          investments: prisma.investments,
          idempotency_keys: prisma.idempotency_keys,
        };
        // Execute the callback with the mock tx
        return await callback(tx);
      }),
    };

    const svc = new InvestmentsService(prisma);
    const result = await svc.investIdempotent(
      'u1',
      { product_id: 'p1', amount: 1000 },
      'unique-key-123',
    );

    // Verify the transaction was called
    expect(prisma.$transaction).toHaveBeenCalled();

    // Verify the result contains the investment data
    expect(result).toEqual(
      expect.objectContaining({
        id: 'inv1',
        user_id: 'u1',
        product_id: 'p1',
        amount: expect.any(Object), // Prisma.Decimal
      }),
    );

    // Verify wallet was updated
    expect(prisma.wallets.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { user_id: 'u1' },
        data: { balance: { decrement: expect.anything() } }, // Can be string or number
      }),
    );

    // Verify investment was created
    expect(prisma.investments.create).toHaveBeenCalled();

    // Verify idempotency key was stored
    expect(prisma.idempotency_keys.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          key: 'unique-key-123',
          user_id: 'u1',
          response: expect.any(Object),
        }),
      }),
    );
  });
});
