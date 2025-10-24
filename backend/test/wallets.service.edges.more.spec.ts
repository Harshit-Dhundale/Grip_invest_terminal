import { WalletsService } from '../src/wallets/wallets.service';
import { BadRequestException } from '@nestjs/common';

describe('WalletsService – edges', () => {
  it('topup → rejects non-positive amount', async () => {
    const prisma: any = { wallets: { update: jest.fn() } };
    const svc = new WalletsService(prisma);
    await expect(svc.topup('u1', 0)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('topupIdempotent → returns existing stored response when key reused', async () => {
    const prisma: any = {
      idempotency_keys: { findUnique: jest.fn().mockResolvedValue({ response: { ok: true, balance: '123' } }) },
      wallets: { update: jest.fn() },
    };
    const svc = new WalletsService(prisma);
    const out = await svc.topupIdempotent('u1', 100, 'K1');
    expect(out).toEqual({ ok: true, balance: '123' });
  });

  it('topupIdempotent returns stored response immediately (early replay)', async () => {
  const prisma: any = {
    idempotency_keys: {
      findUnique: jest.fn().mockResolvedValue({ response: { ok: true, balance: '10' } }),
    },
  };
  const svc = new (require('../src/wallets/wallets.service').WalletsService)(prisma);
  await expect(svc.topupIdempotent('u', 1, 'k')).resolves.toEqual({ ok: true, balance: '10' });
});

it('topupIdempotent rejects invalid amount', async () => {
  const prisma: any = { idempotency_keys: { findUnique: jest.fn().mockResolvedValue(null) } };
  const svc = new (require('../src/wallets/wallets.service').WalletsService)(prisma);
  await expect(svc.topupIdempotent('u', 0, 'k')).rejects.toThrow('Amount must be positive');
  await expect(svc.topupIdempotent('u', -10, 'k2')).rejects.toThrow('Amount must be positive');
});

it('topupIdempotent rethrows non-P2002 errors', async () => {
  const prisma: any = {
    idempotency_keys: { findUnique: jest.fn().mockResolvedValue(null) },
    $transaction: jest.fn().mockRejectedValue(new Error('Network error')),
  };
  const svc = new (require('../src/wallets/wallets.service').WalletsService)(prisma);
  await expect(svc.topupIdempotent('u', 100, 'k-fail')).rejects.toThrow('Network error');
});

});
