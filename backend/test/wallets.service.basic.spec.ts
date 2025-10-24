
import { WalletsService } from '../src/wallets/wallets.service';
import { Prisma } from '@prisma/client';
import { BadRequestException } from '@nestjs/common';

describe('WalletsService – basic topup()', () => {
  it('throws on invalid amount', async () => {
    const prisma: any = { wallets: { update: jest.fn() } };
    const svc = new WalletsService(prisma);
    await expect(svc.topup('U1', 0)).rejects.toThrow(BadRequestException);
  });
  it('increments balance on valid amount', async () => {
    const prisma: any = { wallets: { update: jest.fn().mockResolvedValue({ balance: new Prisma.Decimal(200) }) } };
    const svc = new WalletsService(prisma);
    const out = await svc.topup('U1', 50);
    expect(prisma.wallets.update).toHaveBeenCalled();
    expect(out.balance.toString()).toBe('200');
  });

  it('get returns a wallet by user_id', async () => {
  const prisma: any = { wallets: { findUnique: jest.fn().mockResolvedValue({ user_id:'u', balance: 0 }) } };
  const { WalletsService } = require('../src/wallets/wallets.service');
  const svc = new WalletsService(prisma);
  await expect(svc.get('u')).resolves.toEqual({ user_id:'u', balance:0 });
});



});
