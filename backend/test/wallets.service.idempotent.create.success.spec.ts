import { WalletsService } from '../src/wallets/wallets.service';
import { Prisma } from '@prisma/client';

describe('WalletsService – idempotent new key success', () => {
  it('creates key and returns fresh response when no existing key and no P2002', async () => {
    const prisma: any = {
      idempotency_keys: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 'K1' }),
      },
      wallets: { update: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(200) }) },
      $transaction: (fn: any) => fn(prisma),
    };
    const svc = new WalletsService(prisma);
    const out = await svc.topupIdempotent('u1', 100, 'K1');
    expect(out).toEqual({ ok: true, balance: '200' });
  });
});
