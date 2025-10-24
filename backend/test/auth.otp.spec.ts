import { AuthService } from '../src/auth/auth.service';
import { AIService } from '../src/ai/ai.service';

describe('AuthService OTP non-disclosure', () => {
  const prisma: any = {
    users: { findUnique: jest.fn() },
    password_reset_tokens: { create: jest.fn() },
  };
  const svc = new AuthService(prisma, new AIService());

  it('does not disclose if email is unknown', async () => {
    prisma.users.findUnique.mockResolvedValue(null);
    const res = await svc.requestPasswordReset('nobody@example.com');
    expect(res).toEqual({ ok: true });
  });
});
