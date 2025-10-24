import { AuthService } from '../src/auth/auth.service';

function makePrismaMock() {
  return {
    users: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    password_reset_tokens: {
      count: jest.fn(),
      updateMany: jest.fn(),
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    $transaction: (ops: any) => Array.isArray(ops) ? Promise.all(ops) : ops(null),
  } as any;
}

describe('AuthService password reset flow (no SMTP)', () => {
  const prisma = makePrismaMock();
  const ai = { suggestPasswordImprovements: jest.fn().mockResolvedValue('ok') } as any;
  const svc = new AuthService(prisma, ai);

  beforeEach(() => {
    jest.resetAllMocks();
    delete process.env.SMTP_HOST; // ensure console path
  });

  it('requestPasswordReset soft-throttles and logs OTP to console if no SMTP', async () => {
    const user = { id: 'u1', email: 'u@e.com' };
    prisma.users.findUnique.mockResolvedValue(user);
    prisma.password_reset_tokens.count.mockResolvedValue(0);
    prisma.password_reset_tokens.updateMany.mockResolvedValue({ count: 0 });
    prisma.password_reset_tokens.create.mockResolvedValue({});
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const res = await svc.requestPasswordReset(user.email);
    expect(res).toEqual({ ok: true });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it('resetPassword denies invalid OTP and increments attempts', async () => {
    const user = { id: 'u1', email: 'u@e.com', password_hash: 'x' };
    prisma.users.findUnique.mockResolvedValue(user);
    prisma.password_reset_tokens.findFirst.mockResolvedValue({
      id: 't1', user_id: 'u1', otp_hash: await (await import('bcryptjs')).hash('654321', 10),
      used_at: null, expires_at: new Date(Date.now() + 60000), attempt_count: 0,
    });
    await expect(svc.resetPassword(user.email, '123456', 'NewPass!1'))
      .rejects.toThrow('OTP invalid');
    expect(prisma.password_reset_tokens.update).toHaveBeenCalled();
  });
  it('resetPassword increments attempts and refuses after max', async () => {
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }) },
    password_reset_tokens: {
      findFirst: jest.fn().mockResolvedValue({
        id: 't1', user_id: 'u1', used_at: null,
        expires_at: new Date(Date.now() + 60_000),
        attempt_count: 4, // one below default max=5
        otp_hash: 'hash',
      }),
      update: jest.fn(),
    },
  };
  jest.mock('bcryptjs', () => ({ __esModule: true, default: { compare: jest.fn().mockResolvedValue(false) } }));
  process.env.OTP_MAX_ATTEMPTS = '5';
  const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
  await expect(svc.resetPassword('e@test', 'wrong', 'New$Pass1')).rejects.toThrow();
  expect(prisma.password_reset_tokens.update).toHaveBeenCalled(); // attempts incremented
});
it('resetPassword rejects when attempts exceeded', async () => {
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }) },
    password_reset_tokens: {
      findFirst: jest.fn().mockResolvedValue({
        id:'t1', user_id:'u1', used_at:null,
        expires_at:new Date(Date.now()+60000),
        attempt_count:5, otp_hash:'h'
      }),
      update: jest.fn(),
    },
  };
  process.env.OTP_MAX_ATTEMPTS='5';
  const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
  await expect(svc.resetPassword('e@test','x','NewPass1!')).rejects.toThrow();
});

});
