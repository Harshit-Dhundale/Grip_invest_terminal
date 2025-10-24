import { InvestmentsService } from '../src/investments/investments.service';

describe('InvestmentsService – idempotent P2002 retry branch', () => {
  it('on P2002 during idempotent save → returns stored response (hits retry/again fetch)', async () => {
    const stored = {
      response: {
        id: 'i1',
        user_id: 'u1',
        product_id: 'p1',
        amount: '100',
        expected_return: '10',
        status: 'active',
      },
    };

    const prisma: any = {
      idempotency_keys: {
        findUnique: jest.fn()
          .mockResolvedValueOnce(null)   // first lookup (no key yet)
          .mockResolvedValueOnce(stored),// lookup after P2002
      },
      investment_products: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'p1', tenure_months: 1, annual_yield: 12, min_investment: 10,
        }),
      },
      wallets: {
        findUnique: jest.fn().mockResolvedValue({ user_id: 'u1', balance: 1000 }),
        update: jest.fn().mockResolvedValue({}),
      },
      investments: {
        create: jest.fn().mockResolvedValue({
          id: 'i1', user_id: 'u1', product_id: 'p1',
          amount: '100', expected_return: '10', status: 'active',
        }),
      },
      idempotency_keys_create_should_throw: true, // marker for our tx mock
      $transaction: jest.fn(async (fn: any) => {
        // simulate tx with P2002 when creating idempotency row
        const tx = {
          wallets: prisma.wallets,
          investments: prisma.investments,
          idempotency_keys: {
            create: jest.fn().mockRejectedValue({ code: 'P2002' }),
          },
        };
        try {
          return await fn(tx);
        } catch (e) {
          throw e;
        }
      }),
    };

    const svc = new InvestmentsService(prisma);
    const out: any = await svc.investIdempotent('u1', { product_id: 'p1', amount: 100 }, 'KEY');

    expect(out).toEqual(stored.response); // hits the final mapping/return
    expect(prisma.idempotency_keys.findUnique).toHaveBeenCalledTimes(2);
  });
  it('investIdempotent returns stored response immediately', async () => {
  const prisma: any = { idempotency_keys: { findUnique: jest.fn().mockResolvedValue({ response: { ok: true, id: 'X' } }) } };
  const svc = new (require('../src/investments/investments.service').InvestmentsService)(prisma);
  await expect(svc.investIdempotent('u', { product_id: 'p', amount: 10 }, 'K')).resolves.toEqual({ ok: true, id: 'X' });
});
it('investIdempotent recovers when idempotency create hits P2002', async () => {
  const prisma: any = {
    idempotency_keys: {
      findUnique: jest.fn()
        .mockResolvedValueOnce(null) // before
        .mockResolvedValueOnce({ response: { ok: true, id: 'Y' } }), // after P2002
    },
    investment_products: { findUnique: jest.fn().mockResolvedValue({ id: 'p', min_investment: 0, annual_yield: 10, tenure_months: 12 }) },
    wallets: { findUnique: jest.fn().mockResolvedValue({ balance: 1000 }) },
    $transaction: async (cb: any) => {
      const tx = {
        wallets: { update: jest.fn() },
        investments: { create: jest.fn().mockResolvedValue({ id: 'Y' }) },
        idempotency_keys: { create: jest.fn(() => { const e: any = new Error(); e.code = 'P2002'; throw e; }) },
      };
      return cb(tx);
    },
  };
  const svc = new (require('../src/investments/investments.service').InvestmentsService)(prisma);
  await expect(svc.investIdempotent('u', { product_id: 'p', amount: 100 }, 'K')).resolves.toEqual({ ok: true, id: 'Y' });
});

it('investIdempotent rethrows non-P2002 transaction errors', async () => {
  const prisma: any = {
    idempotency_keys: { findUnique: jest.fn().mockResolvedValue(null) },
    investment_products: { findUnique: jest.fn().mockResolvedValue({ id:'p', annual_yield:10, tenure_months:12, min_investment:0 }) },
    wallets: { findUnique: jest.fn().mockResolvedValue({ balance: 1000 }) },
    $transaction: jest.fn(async (cb:any) => { throw Object.assign(new Error('db'), { code: 'X' }); }),
  };
  const { InvestmentsService } = require('../src/investments/investments.service');
  const svc = new InvestmentsService(prisma);
  await expect(svc.investIdempotent('u', { product_id:'p', amount: 100 }, 'K')).rejects.toThrow('db');
});



});
