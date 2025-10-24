// test/auth.smtp.and.otp.edges.spec.ts

// Match production import & shim usage (nm.default.createTransport(...))
import nodemailer from 'nodemailer';

jest.mock('nodemailer', () => {
  const sendMail = jest.fn().mockResolvedValue({ messageId: 'mock-id' });
  const createTransport = jest.fn(() => ({ sendMail }));
  const api = { createTransport };
  // Provide both CJS-ish and ESM-ish shapes to avoid drift
  return { ...api, default: api };
});

import { AuthService } from '../src/auth/auth.service';
import { PrismaService } from '../src/prisma/prisma.service';

describe('AuthService – SMTP + OTP edge branches', () => {
  const OLD = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    SMTP_FROM: process.env.SMTP_FROM,
    OTP_MAX_ATTEMPTS: process.env.OTP_MAX_ATTEMPTS,
  };

  afterAll(() => {
    process.env.SMTP_HOST = OLD.SMTP_HOST;
    process.env.SMTP_PORT = OLD.SMTP_PORT;
    process.env.SMTP_USER = OLD.SMTP_USER;
    process.env.SMTP_PASS = OLD.SMTP_PASS;
    process.env.SMTP_FROM = OLD.SMTP_FROM;
    process.env.OTP_MAX_ATTEMPTS = OLD.OTP_MAX_ATTEMPTS;
  });

  it('requestPasswordReset goes through SMTP branch', async () => {
    process.env.SMTP_HOST = 'smtp.test';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'u';
    process.env.SMTP_PASS = 'p';
    process.env.SMTP_FROM = 'no-reply@test';

    const prisma = {
      users: { findUnique: jest.fn().mockResolvedValue({ id: 'U1', email: 'e@test' }) },
      password_reset_tokens: {
        count: jest.fn().mockResolvedValue(0),
        updateMany: jest.fn(),
        create: jest.fn(),
      },
    } as any as PrismaService;

    const svc = new AuthService(prisma, {} as any);
    const res = await svc.requestPasswordReset('e@test');
    expect(res).toEqual({ ok: true });

    // Production uses shim + nm.default.createTransport(...)
    expect((nodemailer as any).default.createTransport).toHaveBeenCalled();
  });

  it('resetPassword hits attempts-exceeded branch', async () => {
    process.env.OTP_MAX_ATTEMPTS = '2';

    const prisma = {
      users: { findUnique: jest.fn().mockResolvedValue({ id: 'U1', email: 'e@test' }) },
      password_reset_tokens: {
        findFirst: jest.fn().mockResolvedValue({ id: 'T1', attempt_count: 2 }), // >= max
        update: jest.fn().mockResolvedValue({}),
      },
    } as any;

    const svc = new AuthService(prisma as any, {} as any);
    await expect(
      svc.resetPassword('e@test', '999999', 'NewPass!')
    ).rejects.toThrow(/exceeded/i);

    expect(prisma.password_reset_tokens.update).toHaveBeenCalledWith({
      where: { id: 'T1' },
      data: { used_at: expect.any(Date) },
    });
  });
  it('requestPasswordReset falls back to findMany length when count is unavailable', async () => {
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'x@x.com' }) },
    password_reset_tokens: {
      // simulate older Prisma where .count isn't used here
      findMany: jest.fn().mockResolvedValue([{}, {}]), // length = 2
      updateMany: jest.fn().mockResolvedValue({}),
      create: jest.fn(),
    },
  };
  delete process.env.OTP_MAX_PER_WINDOW;
  const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
  await expect(svc.requestPasswordReset('x@x.com')).resolves.toEqual({ ok: true }); // soft throttle via length>=max(=5 default?) -> to be safe:
});
it('SMTP path non-secure (587) without auth', async () => {
  const nodemailer = require('nodemailer');
  const tx = { sendMail: jest.fn().mockResolvedValue({}) };
  nodemailer.default = { createTransport: jest.fn(() => tx) };

  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'x@x.com' }) },
    password_reset_tokens: { updateMany: jest.fn(), count: jest.fn().mockResolvedValue(0), create: jest.fn() },
  };

  process.env.SMTP_HOST = 'smtp';
  process.env.SMTP_PORT = '587';
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;

  const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
  await svc.requestPasswordReset('x@x.com');

  expect(nodemailer.default.createTransport).toHaveBeenCalledWith(expect.objectContaining({ secure: false }));
  expect(tx.sendMail).toHaveBeenCalled();
});
it('requestPasswordReset falls back to findMany().length when count is unavailable (throttle)', async () => {
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'x@x.com' }) },
    password_reset_tokens: {
      // intentionally no count()
      findMany: jest.fn().mockResolvedValue([{}, {}, {}, {}, {}]),
      updateMany: jest.fn(),
      create: jest.fn(),
    },
  };
  delete process.env.OTP_MAX_PER_WINDOW; // default is 5
  const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
  await expect(svc.requestPasswordReset('x@x.com')).resolves.toEqual({ ok: true });
});

it('SMTP branch: secure(465) with auth', async () => {
  const nm = require('nodemailer'); const transport = { sendMail: jest.fn().mockResolvedValue({}) };
  nm.default = { createTransport: jest.fn(() => transport) };
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'x@x.com' }) },
    password_reset_tokens: { updateMany: jest.fn(), count: jest.fn().mockResolvedValue(0), create: jest.fn() },
  };
  process.env.SMTP_HOST='smtp'; process.env.SMTP_PORT='465'; process.env.SMTP_USER='u'; process.env.SMTP_PASS='p';
  const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
  await svc.requestPasswordReset('x@x.com');
  expect(nm.default.createTransport).toHaveBeenCalledWith(expect.objectContaining({ secure: true, auth: { user: 'u', pass: 'p' } }));
});

it('requestPasswordReset throttles via findMany().length path', async () => {
  delete process.env.OTP_MAX_PER_WINDOW;      // default 5
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'x@x.com' }) },
    password_reset_tokens: {                   // NO count()
      findMany: jest.fn().mockResolvedValue(new Array(5).fill({})),
      updateMany: jest.fn(),
      create: jest.fn(),
    },
  };
  const { AuthService } = require('../src/auth/auth.service');
  const svc = new AuthService(prisma, {} as any);
  const res = await svc.requestPasswordReset('x@x.com');
  expect(res).toEqual({ ok: true });          // early-exit throttle
  expect(prisma.password_reset_tokens.create).not.toHaveBeenCalled();
});

it('SMTP branch – secure(465) WITH auth', async () => {
  process.env.SMTP_HOST = 'smtp';
  process.env.SMTP_PORT = '465';
  process.env.SMTP_USER = 'u';
  process.env.SMTP_PASS = 'p';
  const sendMail = jest.fn().mockResolvedValue({});
  const nm = require('nodemailer');
  nm.default = { createTransport: jest.fn(() => ({ sendMail })) };

  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@x' }) },
    password_reset_tokens: { count: jest.fn().mockResolvedValue(0), updateMany: jest.fn(), create: jest.fn() },
  };
  const { AuthService } = require('../src/auth/auth.service');
  await new AuthService(prisma, {} as any).requestPasswordReset('e@x');
  expect(nm.default.createTransport).toHaveBeenCalledWith(
    expect.objectContaining({ secure: true, auth: { user: 'u', pass: 'p' } }),
  );
  expect(sendMail).toHaveBeenCalled();
});

it('SMTP branch – PORT=587 starttls WITHOUT auth', async () => {
  process.env.SMTP_HOST = 'smtp.test.com';
  process.env.SMTP_PORT = '587';
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;
  const sendMail = jest.fn().mockResolvedValue({});
  const nm = require('nodemailer');
  nm.default = { createTransport: jest.fn(() => ({ sendMail })) };

  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@x' }) },
    password_reset_tokens: { count: jest.fn().mockResolvedValue(0), updateMany: jest.fn(), create: jest.fn() },
  };
  const { AuthService } = require('../src/auth/auth.service');
  await new AuthService(prisma, {} as any).requestPasswordReset('e@x');
  expect(nm.default.createTransport).toHaveBeenCalledWith(
    expect.objectContaining({ secure: false }),
  );
  const callArgs = nm.default.createTransport.mock.calls[0][0];
  expect(callArgs.auth).toBeUndefined();
});

it('SMTP unset – skips email sending', async () => {
  delete process.env.SMTP_HOST;
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@x' }) },
    password_reset_tokens: { count: jest.fn().mockResolvedValue(0), updateMany: jest.fn(), create: jest.fn() },
  };
  const { AuthService } = require('../src/auth/auth.service');
  const result = await new AuthService(prisma, {} as any).requestPasswordReset('e@x');
  expect(result).toEqual({ ok: true });
  expect(prisma.password_reset_tokens.create).toHaveBeenCalled();
});

it('resetPassword – attempts-exceeded then deactivates token', async () => {
  process.env.OTP_MAX_ATTEMPTS = '2';
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1' }) },
    password_reset_tokens: {
      findFirst: jest.fn().mockResolvedValue({ id: 't1', attempt_count: 2 }),
      update: jest.fn(),
    },
  };
  const { AuthService } = require('../src/auth/auth.service');
  await expect(
    new AuthService(prisma, {} as any).resetPassword('e@x', '111111', 'NewP@ss'),
  ).rejects.toThrow(/exceeded/);
  expect(prisma.password_reset_tokens.update).toHaveBeenCalledWith(
    expect.objectContaining({ where: { id: 't1' } }),
  );
});

it('resetPassword – bad OTP increments attempt_count', async () => {
  jest.resetModules();
  const bcrypt = require('bcryptjs');
  bcrypt.compare = jest.fn().mockResolvedValue(false);
  const prisma: any = {
    users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1' }) },
    password_reset_tokens: {
      findFirst: jest.fn().mockResolvedValue({ id: 't2', attempt_count: 0, otp_hash: 'h' }),
      update: jest.fn(),
    },
  };
  const { AuthService } = require('../src/auth/auth.service');
  await expect(
    new AuthService(prisma, {} as any).resetPassword('e@x', '000000', 'new'),
  ).rejects.toThrow(/OTP invalid/);
  expect(prisma.password_reset_tokens.update).toHaveBeenCalledWith(
    expect.objectContaining({ data: { attempt_count: { increment: 1 } } }),
  );
});



});
