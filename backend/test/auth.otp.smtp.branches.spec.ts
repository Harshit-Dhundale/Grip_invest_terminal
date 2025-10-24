// test/auth.otp.smtp.branches.spec.ts
import { AuthService } from '../src/auth/auth.service';
import nodemailer from 'nodemailer';

jest.mock('nodemailer', () => {
  const sendMail = jest.fn().mockResolvedValue({ messageId: 'mock-id' });
  const createTransport = jest.fn(() => ({ sendMail }));
  // Support ESM default import + CJS named usage
  return { __esModule: true, default: { createTransport }, createTransport, sendMail };
});

const prisma: any = {
  users: { findUnique: jest.fn() },
  password_reset_tokens: {
    count: jest.fn(),
    updateMany: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
  },
  // Support both array and callback forms
  $transaction: (ops: any[] | ((tx: any) => any)) =>
    typeof ops === 'function' ? ops(prisma) : Promise.all(ops),
};

const ai: any = { suggestPasswordImprovements: jest.fn().mockResolvedValue([]) };

describe('AuthService OTP SMTP branches', () => {
  const OLD_ENV = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...OLD_ENV };
  });

  afterAll(() => {
    process.env = { ...OLD_ENV };
  });

  it('requestPasswordReset → SMTP branch', async () => {
    process.env.SMTP_HOST = 'smtp.test';
    process.env.SMTP_PORT = '587';

    prisma.users.findUnique.mockResolvedValue({ id: 'u1', email: 'e@test' });
    prisma.password_reset_tokens.count.mockResolvedValue(0);
    prisma.password_reset_tokens.create.mockResolvedValue({});

    const svc = new AuthService(prisma, ai);
    const out = await svc.requestPasswordReset('e@test');

    expect(out).toEqual({ ok: true });

    // Either import style is fine
    const ctor =
      (nodemailer as any).default?.createTransport ??
      (nodemailer as any).createTransport;
    expect(ctor).toHaveBeenCalled();

    const transport =
      (nodemailer as any).default?.createTransport?.mock.results[0]?.value ??
      (nodemailer as any).createTransport.mock.results[0]?.value;
    expect(transport.sendMail).toHaveBeenCalled();
  });

  it('requestPasswordReset → no SMTP branch', async () => {
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;

    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    prisma.users.findUnique.mockResolvedValue({ id: 'u1', email: 'e@test' });
    prisma.password_reset_tokens.count.mockResolvedValue(0);
    prisma.password_reset_tokens.create.mockResolvedValue({});

    const svc = new AuthService(prisma, ai);
    const out = await svc.requestPasswordReset('e@test');

    expect(out).toEqual({ ok: true });
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it('resetPassword → attempts exceeded', async () => {
    prisma.users.findUnique.mockResolvedValue({ id: 'u1' });
    prisma.password_reset_tokens.findFirst.mockResolvedValue({
      id: 't1',
      attempt_count: 99,
      expires_at: new Date(Date.now() + 60_000),
    });

    const svc = new AuthService(prisma, ai);
    await expect(
      svc.resetPassword('e@test', '000000', 'NewP')
    ).rejects.toThrow('OTP attempts exceeded');
  });
});
