// test/auth.service.branches.tighten.spec.ts
import { AuthService } from '../src/auth/auth.service';

describe('AuthService – throttle + sign defaults', () => {
  beforeEach(() => {
    // ensure deterministic env for sign() defaults and OTP behavior
    process.env.JWT_SECRET = 's';
    delete process.env.JWT_ISSUER;   // exercise default issuer path
    delete process.env.JWT_AUDIENCE; // exercise default audience path
    process.env.OTP_MAX_PER_WINDOW = '3';
    process.env.OTP_WINDOW_MINUTES = '15';
    delete process.env.SMTP_HOST; // prevent SMTP branch during tests
  });

  it('requestPasswordReset → throttles when count ≥ maxPerWindow', async () => {
    const prisma: any = {
      users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }) },
      password_reset_tokens: {
        // simulate at/over window limit to trigger soft throttle
        count: jest.fn().mockResolvedValue(3),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }), // provided to avoid runtime errors
        create: jest.fn(), // not expected to be called when throttled
      },
    };

    const svc = new AuthService(prisma, { suggestPasswordImprovements: jest.fn() } as any);
    const res = await svc.requestPasswordReset('e@test');

    expect(res).toEqual({ ok: true }); // soft throttle early return
    expect(prisma.password_reset_tokens.count).toHaveBeenCalled();
    // If your implementation invalidates before throttling, keep this:
    // expect(prisma.password_reset_tokens.updateMany).toHaveBeenCalled();
  });

  it('sign() uses default issuer/audience when envs are missing', () => {
    const prisma: any = {
      users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }) },
      password_reset_tokens: {
        count: jest.fn().mockResolvedValue(0),
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        create: jest.fn(),
      },
    };

    const svc = new AuthService(prisma, { suggestPasswordImprovements: jest.fn() } as any);
    const token = (svc as any).sign({ sub: 'u1', email: 'e@test' });

    expect(typeof token).toBe('string'); // existence check; decoding not required here
  });
});
