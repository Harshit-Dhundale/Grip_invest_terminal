// test/wallets.service.branches.spec.ts
import { WalletsService } from '../src/wallets/wallets.service';
import { Prisma } from '@prisma/client';

describe('WalletsService branches', () => {
  const prisma: any = {
    idempotency_keys: { findUnique: jest.fn(), create: jest.fn() },
    wallets: { update: jest.fn() },
    $transaction: (fn: any) => fn(prisma),
  };

  it('topup invalid amount', async () => {
    const s = new WalletsService(prisma);
    await expect(s.topup('u', 0)).rejects.toThrow('Amount must be positive');
  });

  it('topupIdempotent P2002 race', async () => {
    const s = new WalletsService(prisma);
    prisma.idempotency_keys.findUnique.mockResolvedValue(null);
    prisma.wallets.update.mockResolvedValue({ balance: new Prisma.Decimal(150) });
    prisma.idempotency_keys.create.mockRejectedValueOnce({ code: 'P2002' });
    prisma.idempotency_keys.findUnique.mockResolvedValueOnce({ response: { ok: true, balance: '150' } });
    const res = await s.topupIdempotent('u', 50, 'K');
    expect(res.balance).toBe('150');
  });
});
