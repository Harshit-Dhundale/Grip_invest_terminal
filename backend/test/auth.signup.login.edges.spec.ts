// test/auth.signup.login.edges.spec.ts
import { AuthService } from '../src/auth/auth.service';
import bcrypt from 'bcryptjs';

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('h'),
  compare: jest.fn().mockResolvedValue(false), // invalid login
}));

const prisma = {
  users: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  wallets: {
    create: jest.fn(),
  },
  $transaction: jest.fn((ops: any[]) => Promise.all(ops)),
} as any;

const ai = { suggestPasswordImprovements: jest.fn().mockResolvedValue(['ok']) } as any;

describe('AuthService signup/login', () => {
  it('signup creates user + wallet', async () => {
    prisma.users.findUnique.mockResolvedValue(null);
    prisma.users.create.mockResolvedValue({ id: 'u1', email: 'e@test', first_name: 'F' });
    prisma.wallets.create.mockResolvedValue({ id: 'w1' });
    const svc = new AuthService(prisma, ai);
    const res = await svc.signup({ first_name: 'F', email: 'e@test', password: 'P1' });
    expect(res.user.id).toBe('u1');
    expect(prisma.wallets.create).toHaveBeenCalled();
  });

  it('login invalid password throws', async () => {
    prisma.users.findUnique.mockResolvedValue({ id: 'u1', email: 'e@test', password_hash: 'h' });
    const svc = new AuthService(prisma, ai);
    await expect(svc.login({ email: 'e@test', password: 'x' })).rejects.toThrow();
  });
});
