// test/auth.buildroles.and.sign.spec.ts
import { AuthService } from '../src/auth/auth.service';

const mockPrisma: any = {};
const mockAI: any = { suggestPasswordImprovements: jest.fn().mockResolvedValue([]) };

describe('AuthService small units', () => {
  it('buildRoles → admin', () => {
    process.env.ADMIN_EMAILS = 'admin@test.com,super@test.com';
    const svc = new AuthService(mockPrisma, mockAI);
    expect((svc as any).buildRoles('admin@test.com')).toEqual(['admin']);
  });

  it('buildRoles → user', () => {
    process.env.ADMIN_EMAILS = 'admin@test.com';
    const svc = new AuthService(mockPrisma, mockAI);
    expect((svc as any).buildRoles('normal@test.com')).toEqual(['user']);
  });

  it('sign() sets issuer/audience', () => {
    process.env.JWT_SECRET = 's';
    process.env.JWT_ISSUER = 'iss';
    process.env.JWT_AUDIENCE = 'aud';
    const svc = new AuthService(mockPrisma, mockAI);
    const t = (svc as any).sign({ sub: 'u1' });
    expect(typeof t).toBe('string');
  });
  it('buildRoles → admin when email in ADMIN_EMAILS; otherwise user', () => {
  const svc = new (require('../src/auth/auth.service').AuthService)({} as any, {} as any);
  process.env.ADMIN_EMAILS = 'admin@a.com, root@b.com';
  // @ts-ignore
  expect(svc['buildRoles']('admin@a.com')).toEqual(['admin']);
  process.env.ADMIN_EMAILS = '';
  // @ts-ignore
  expect(svc['buildRoles']('someone@c.com')).toEqual(['user']);
});
it('sign uses JWT_* env overrides', () => {
  const jwt = require('jsonwebtoken'); jwt.sign = jest.fn().mockReturnValue('T');
  const svc = new (require('../src/auth/auth.service').AuthService)({} as any, {} as any);
  process.env.JWT_SECRET='s'; process.env.JWT_ISSUER='i'; process.env.JWT_AUDIENCE='a';
  // @ts-ignore
  expect((svc as any).sign({ sub:'x' })).toBe('T');
  expect(jwt.sign).toHaveBeenCalledWith({ sub:'x' }, 's', expect.objectContaining({ issuer:'i', audience:'a' }));
});

it('sign() uses env **defaults** when JWT_* not set', () => {
  delete process.env.JWT_SECRET;
  delete process.env.JWT_ISSUER;
  delete process.env.JWT_AUDIENCE;
  const jwt = require('jsonwebtoken');
  const spy = jest.spyOn(jwt, 'sign');
  const { AuthService } = require('../src/auth/auth.service');
  new AuthService({} as any, {} as any)['sign']({ sub: 'u' });
  expect(spy).toHaveBeenCalledWith(
    expect.any(Object),
    expect.any(String),
    expect.objectContaining({ issuer: 'gripinvest', audience: 'gripinvest-clients' }),
  );
});

it('signup – with optional fields (first_name, last_name, risk_appetite)', async () => {
  const bcrypt = require('bcryptjs');
  bcrypt.hash = jest.fn().mockResolvedValue('hashed');
  const prisma: any = {
    users: {
      findUnique: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({ id: 'u1', email: 'new@test.com' }),
    },
    wallets: {
      create: jest.fn().mockResolvedValue({ id: 'w1', user_id: 'u1', balance: 0 }),
    },
  };
  const ai: any = { suggestPasswordImprovements: jest.fn().mockResolvedValue([]) };
  const { AuthService } = require('../src/auth/auth.service');
  const result = await new AuthService(prisma, ai).signup({
    email: 'new@test.com',
    password: 'Pass123!',
    first_name: 'John',
    last_name: 'Doe',
    risk_appetite: 'aggressive',
  });
  expect(result.user.id).toBe('u1');
  expect(prisma.users.create).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        first_name: 'John',
        last_name: 'Doe',
        risk_appetite: 'aggressive',
      }),
    }),
  );
});

it('signup – email collision throws BadRequestException', async () => {
  const prisma: any = {
    users: {
      findUnique: jest.fn().mockResolvedValue({ id: 'existing', email: 'taken@test.com' }),
    },
  };
  const { AuthService } = require('../src/auth/auth.service');
  const { BadRequestException } = require('@nestjs/common');
  await expect(
    new AuthService(prisma, {} as any).signup({
      email: 'taken@test.com',
      password: 'Pass123!',
    }),
  ).rejects.toThrow(BadRequestException);
});

});
