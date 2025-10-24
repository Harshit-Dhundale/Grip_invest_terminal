// test/wallet.topup.spec.ts
import { WalletsService, TopupResponse } from '../src/wallets/wallets.service';
import { Prisma } from '@prisma/client';

describe('WalletsService idempotent topup', () => {
  const prisma: any = {
    idempotency_keys: { findUnique: jest.fn(), create: jest.fn() },
    wallets: { update: jest.fn() },
    $transaction: (fn: any) => fn(prisma),
  };
  const svc = new WalletsService(prisma);

  it('returns existing response for same key', async () => {
    const stored: TopupResponse = { ok: true, balance: '100' };
    prisma.idempotency_keys.findUnique.mockResolvedValue({ response: stored });
    const r = await svc.topupIdempotent('u1', 50, 'K1');
    expect(r.balance).toBe('100');
  });

  it('creates new response for new key', async () => {
    prisma.idempotency_keys.findUnique.mockResolvedValue(null);
    prisma.wallets.update.mockResolvedValue({ balance: new Prisma.Decimal(150) });
    prisma.idempotency_keys.create.mockResolvedValue({});
    const r = await svc.topupIdempotent('u1', 50, 'K2');
    expect(r.ok).toBe(true);
  });
  it('topup accepts positive amount (normal success path)', async () => {
  const prisma: any = {
    wallets: { update: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(200) }) },
  };
  const svc = new WalletsService(prisma);
  const out = await svc.topup('u', 50);
  expect(out.balance.toString()).toBe('200');
  expect(prisma.wallets.update).toHaveBeenCalled();
});
});
