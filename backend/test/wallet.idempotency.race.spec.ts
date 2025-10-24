import { WalletsService } from '../src/wallets/wallets.service';
import { Prisma } from '@prisma/client';

describe('WalletsService idempotent topup P2002 race', () => {
  const prisma: any = {
    idempotency_keys: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    wallets: {
      update: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(150) }),
    },
    $transaction: (fn: any) => fn(prisma),
  };
  const svc = new WalletsService(prisma);

  it('fetches stored response when unique key collides', async () => {
    prisma.idempotency_keys.findUnique
      .mockResolvedValueOnce(null)                // first check
      .mockResolvedValueOnce({ response: { ok: true, balance: '150' } }); // after collision
    prisma.idempotency_keys.create.mockRejectedValueOnce({ code: 'P2002' });

    const r = await svc.topupIdempotent('u1', 50, 'KEY-1');
    expect(r).toEqual({ ok: true, balance: '150' });
  });
  it('topupIdempotent recovers on P2002 and replays stored response', async () => {
  const prisma: any = {
    idempotency_keys: {
      findUnique: jest.fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ response: { ok:true, balance: '11' } }),
      create: jest.fn()
    },
    $transaction: jest.fn(async (cb:any) => { const e:any = new Error('unique'); e.code='P2002'; throw e; }),
  };
  const { WalletsService } = require('../src/wallets/wallets.service');
  const svc = new WalletsService(prisma);
  await expect(svc.topupIdempotent('u', 1, 'K')).resolves.toEqual({ ok:true, balance:'11' });
});

});
