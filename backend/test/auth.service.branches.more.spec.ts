import { AuthService } from '../src/auth/auth.service';
import { UnauthorizedException } from '@nestjs/common';

// bcrypt mocked: configurable per-test
jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed'),
  compare: jest.fn().mockResolvedValue(true),
}));
import * as bcrypt from 'bcryptjs';

const mkPrisma = (over: Partial<any> = {}) =>
  ({
    users: {
      findUnique: jest.fn(),
      update: jest.fn(),
      ...(over.users || {}),
    },
    wallets: {
      create: jest.fn(),
      ...(over.wallets || {}),
    },
    password_reset_tokens: {
      findFirst: jest.fn(),
      update: jest.fn(),
      ...(over.password_reset_tokens || {}),
    },
    $transaction: (ops: any) => Array.isArray(ops) ? Promise.all(ops) : ops,
    ...(over as object),
  } as any);

describe('AuthService – extra branches', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    process.env.ADMIN_EMAILS = '';
    process.env.JWT_SECRET = 's';
    process.env.JWT_ISSUER = 'iss';
    process.env.JWT_AUDIENCE = 'aud';
  });

  it('login → Unauthorized when password mismatch (hits negative branch)', async () => {
    const prisma = mkPrisma({
      users: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'u1', email: 'a@b', first_name: 'A', password_hash: 'hash',
        }),
      },
    });
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false);

    const svc = new AuthService(prisma, { suggestPasswordImprovements: jest.fn() } as any);
    await expect(svc.login({ email: 'a@b', password: 'bad' }))
      .rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('resetPassword → commits user update and token used_at (hits success end-of-method)',
    async () => {
      const now = new Date();
      const prisma = mkPrisma({
        users: {
          findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }),
          update: jest.fn().mockResolvedValue({}),
        },
        password_reset_tokens: {
          findFirst: jest.fn().mockResolvedValue({
            id: 't1',
            user_id: 'u1',
            used_at: null,
            expires_at: new Date(now.getTime() + 60_000),
            attempt_count: 0,
            otp_hash: 'hashed-otp',
          }),
          update: jest.fn().mockResolvedValue({}),
        },
      });

      // OTP matches
      (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true);

      const svc = new AuthService(prisma, { suggestPasswordImprovements: jest.fn() } as any);
      const out = await svc.resetPassword('e@test', '123456', 'NewStrongPass!');

      expect(out).toEqual({ ok: true });
      expect(prisma.users.update).toHaveBeenCalledTimes(1);
      expect(prisma.password_reset_tokens.update).toHaveBeenCalledTimes(1);
    }
  );
  it('requestPasswordReset throttles when count >= max', async () => {
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'x@x.com' }) },
    password_reset_tokens: {
      count: jest.fn().mockResolvedValue(3),
      updateMany: jest.fn().mockResolvedValue({}),
      create: jest.fn(),
    },
  };
  process.env.OTP_MAX_PER_WINDOW = '2';
  const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
  await expect(svc.requestPasswordReset('x@x.com')).resolves.toEqual({ ok: true }); // soft throttle
  expect(prisma.password_reset_tokens.count).toHaveBeenCalled();
});

});
