// test/auth.service.spec.ts
import { AuthService } from '../src/auth/auth.service';

// ESM-safe nodemailer mock (supports both default and named access)
import nodemailer from 'nodemailer';
jest.mock('nodemailer', () => {
  const sendMail = jest.fn().mockResolvedValue({ messageId: 'mock-id' });
  const createTransport = jest.fn(() => ({ sendMail }));
  return { __esModule: true, default: { createTransport }, createTransport, sendMail };
});

// Minimal, but complete, Prisma stub for this spec
const prisma: any = {
  users: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  wallets: {
    create: jest.fn(),
  },
  password_reset_tokens: {
    count: jest.fn(),       // <-- REQUIRED by requestPasswordReset
    updateMany: jest.fn(),
    create: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
  },
  $transaction: (ops: any[] | ((tx: any) => any)) =>
    typeof ops === 'function' ? ops(prisma) : Promise.all(ops),
};

// AI stub if your AuthService ctor expects it
const ai: any = { suggestPasswordImprovements: jest.fn().mockResolvedValue([]) };

describe('AuthService – SMTP branch + OTP email', () => {
  const OLD_ENV = { ...process.env };

  afterEach(() => {
    jest.clearAllMocks();
    process.env = { ...OLD_ENV };
  });

  it('sends email via nodemailer when SMTP is configured', async () => {
    const email = 'e@test';

    // Force SMTP branch
    process.env.SMTP_HOST = 'smtp.test';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'user';
    process.env.SMTP_PASS = 'pass';
    process.env.SMTP_FROM = 'no-reply@gripinvest.in';
    process.env.OTP_WINDOW_MINUTES = '10';

    // Prime Prisma mocks that requestPasswordReset touches
    prisma.users.findUnique.mockResolvedValue({ id: 'u1', email });
    prisma.password_reset_tokens.count.mockResolvedValue(0); // <-- REQUIRED
    prisma.password_reset_tokens.create.mockResolvedValue({ id: 't1' });

    const svc = new AuthService(prisma, ai);

    const res = await svc.requestPasswordReset(email);
    expect(res).toEqual({ ok: true });

    // Support both default and named access patterns
    const ctor =
      (nodemailer as any).default?.createTransport ??
      (nodemailer as any).createTransport;
    expect(ctor).toHaveBeenCalled();

    // Get the transport instance created by our mock
    const transport =
      (nodemailer as any).default?.createTransport?.mock.results[0]?.value ??
      (nodemailer as any).createTransport.mock.results[0]?.value;

    expect(transport.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: email,
        text: expect.stringMatching(/valid\s+\d+\s+minutes/i),
      }),
    );
  });
it('login succeeds and returns token (admin roles path)', async () => {
  const bcryptMod = require('bcryptjs');
  if (bcryptMod.default?.compare) {
    jest.spyOn(bcryptMod.default, 'compare').mockResolvedValue(true);
  } else {
    jest.spyOn(bcryptMod, 'compare').mockResolvedValue(true);
  }
  const jwt = require('jsonwebtoken'); jwt.sign = jest.fn().mockReturnValue('T');
  process.env.ADMIN_EMAILS = 'admin@test.com';
  const prisma: any = { users: { findUnique: jest.fn().mockResolvedValue({ id:'u1', email:'admin@test.com', first_name:'A', password_hash:'hash' }) } };
  const { AuthService } = require('../src/auth/auth.service');
  const svc = new AuthService(prisma, {} as any);
  const out = await svc.login({ email:'admin@test.com', password:'p' } as any);
  expect(out.token).toBe('T');
  expect(jwt.sign).toHaveBeenCalled();
});

});
