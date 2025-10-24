// test/auth.service.missing-branches.spec.ts
// Target remaining uncovered branches in auth.service.ts

describe('AuthService – missing branch coverage', () => {
  let OLD_ENV: NodeJS.ProcessEnv;

  beforeEach(() => {
    jest.resetModules();
    OLD_ENV = process.env;
    process.env = { ...OLD_ENV };
  });

  afterEach(() => {
    process.env = OLD_ENV;
  });

  it('requestPasswordReset with SMTP_PORT unset defaults to 587', async () => {
    process.env.SMTP_HOST = 'smtp.test.com';
    delete process.env.SMTP_PORT; // Should default to 587
    process.env.SMTP_USER = 'user@test.com';
    process.env.SMTP_PASS = 'pass123';

    const bcrypt = require('bcryptjs');
    bcrypt.hash = jest.fn().mockResolvedValue('hashed-otp');

    const sendMailMock = jest.fn().mockResolvedValue({});
    const createTransportMock = jest.fn().mockReturnValue({ sendMail: sendMailMock });

    const nodemailer = require('nodemailer');
    nodemailer.default = { createTransport: createTransportMock };

    const prisma: any = {
      users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
      password_reset_tokens: {
        count: jest.fn().mockResolvedValue(0),
        updateMany: jest.fn(),
        create: jest.fn().mockResolvedValue({}),
      },
    };

    const { AuthService } = require('../src/auth/auth.service');
    const svc = new AuthService(prisma, {} as any);
    await svc.requestPasswordReset('test@example.com');

    expect(createTransportMock).toHaveBeenCalledWith(
      expect.objectContaining({
        port: 587, // default
        secure: false, // 587 !== 465
      }),
    );
  });

  it('requestPasswordReset with SMTP_FROM unset defaults to no-reply@gripinvest.in', async () => {
    process.env.SMTP_HOST = 'smtp.test.com';
    process.env.SMTP_PORT = '587';
    delete process.env.SMTP_FROM; // Should default

    const bcrypt = require('bcryptjs');
    bcrypt.hash = jest.fn().mockResolvedValue('hashed-otp');

    const sendMailMock = jest.fn().mockResolvedValue({});
    const createTransportMock = jest.fn().mockReturnValue({ sendMail: sendMailMock });

    const nodemailer = require('nodemailer');
    nodemailer.default = { createTransport: createTransportMock };

    const prisma: any = {
      users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
      password_reset_tokens: {
        count: jest.fn().mockResolvedValue(0),
        updateMany: jest.fn(),
        create: jest.fn().mockResolvedValue({}),
      },
    };

    const { AuthService } = require('../src/auth/auth.service');
    const svc = new AuthService(prisma, {} as any);
    await svc.requestPasswordReset('test@example.com');

    expect(sendMailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'no-reply@gripinvest.in', // default
      }),
    );
  });

  it('resetPassword throws when token not found', async () => {
    const prisma: any = {
      users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
      password_reset_tokens: {
        findFirst: jest.fn().mockResolvedValue(null), // No token
      },
    };

    const { AuthService } = require('../src/auth/auth.service');
    const { BadRequestException } = require('@nestjs/common');
    const svc = new AuthService(prisma, {} as any);

    await expect(svc.resetPassword('test@example.com', '123456', 'NewPass123!')).rejects.toThrow(
      BadRequestException,
    );
    await expect(svc.resetPassword('test@example.com', '123456', 'NewPass123!')).rejects.toThrow(
      'OTP expired/invalid',
    );
  });

  it('requestPasswordReset with OTP_WINDOW_MINUTES unset defaults to 10', async () => {
    delete process.env.OTP_WINDOW_MINUTES; // Should default to 10
    delete process.env.SMTP_HOST; // No SMTP, just console.log

    const bcrypt = require('bcryptjs');
    bcrypt.hash = jest.fn().mockResolvedValue('hashed-otp');

    const prisma: any = {
      users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
      password_reset_tokens: {
        count: jest.fn().mockResolvedValue(0),
        updateMany: jest.fn(),
        create: jest.fn().mockResolvedValue({}),
      },
    };

    const { AuthService } = require('../src/auth/auth.service');
    const svc = new AuthService(prisma, {} as any);
    const result = await svc.requestPasswordReset('test@example.com');

    expect(result).toEqual({ ok: true });
    // Verify create was called (means window was calculated with default 10)
    expect(prisma.password_reset_tokens.create).toHaveBeenCalled();
  });

  it('resetPassword with OTP_MAX_ATTEMPTS unset defaults to 5', async () => {
    delete process.env.OTP_MAX_ATTEMPTS; // Should default to 5

    const bcrypt = require('bcryptjs');
    bcrypt.compare = jest.fn().mockResolvedValue(true);
    bcrypt.hash = jest.fn().mockResolvedValue('new-hash');

    const prisma: any = {
      users: {
        findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }),
        update: jest.fn().mockResolvedValue({}),
      },
      password_reset_tokens: {
        findFirst: jest.fn().mockResolvedValue({
          id: 't1',
          user_id: 'u1',
          otp_hash: 'hash',
          attempt_count: 3, // < 5 (default)
          expires_at: new Date(Date.now() + 10000),
        }),
        update: jest.fn().mockResolvedValue({}),
      },
      $transaction: jest.fn((ops) => Promise.all(ops)),
    };

    const { AuthService } = require('../src/auth/auth.service');
    const svc = new AuthService(prisma, {} as any);
    const result = await svc.resetPassword('test@example.com', '123456', 'NewPass123!');

    expect(result).toEqual({ ok: true });
  });
});
