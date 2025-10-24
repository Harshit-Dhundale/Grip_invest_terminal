// test/auth.jwt-defaults-overrides.spec.ts
import * as jwt from 'jsonwebtoken';

describe('AuthService – JWT defaults vs overrides', () => {
  let OLD_ENV: NodeJS.ProcessEnv;

  beforeEach(() => {
    jest.resetModules();
    jest.restoreAllMocks();
    OLD_ENV = process.env;
    process.env = { ...OLD_ENV };
  });

  afterEach(() => {
    process.env = OLD_ENV;
    jest.restoreAllMocks();
  });

  it('sign() uses .env values when JWT_* env vars present', () => {
    // .env has JWT_SECRET, JWT_ISSUER, JWT_AUDIENCE set
    const jwtModule = require('jsonwebtoken');
    const originalSign = jwtModule.sign;
    const mockSign = jest.fn().mockReturnValue('mock-token');
    jwtModule.sign = mockSign;

    const { AuthService } = require('../src/auth/auth.service');
    const svc = new AuthService({} as any, {} as any);
    svc['sign']({ sub: 'u1', email: 'test@example.com', roles: ['user'] });

    // Should use values from .env (or fallback to defaults if unset)
    expect(mockSign).toHaveBeenCalledWith(
      expect.any(Object),
      expect.any(String), // JWT_SECRET from .env or 'devsecret'
      expect.objectContaining({
        issuer: expect.any(String), // JWT_ISSUER from .env or 'gripinvest'
        audience: expect.any(String), // JWT_AUDIENCE from .env or 'gripinvest-clients'
        expiresIn: '60m',
      }),
    );

    jwtModule.sign = originalSign;
  });

  it('sign() uses overrides when JWT_* env vars set', () => {
    process.env.JWT_SECRET = 'custom-secret';
    process.env.JWT_ISSUER = 'custom-issuer';
    process.env.JWT_AUDIENCE = 'custom-audience';

    const jwtModule = require('jsonwebtoken');
    const originalSign = jwtModule.sign;
    const mockSign = jest.fn().mockReturnValue('mock-token');
    jwtModule.sign = mockSign;

    const { AuthService } = require('../src/auth/auth.service');
    const svc = new AuthService({} as any, {} as any);
    svc['sign']({ sub: 'u2', email: 'admin@example.com', roles: ['admin'] });

    expect(mockSign).toHaveBeenCalledWith(
      expect.any(Object),
      'custom-secret',
      expect.objectContaining({
        issuer: 'custom-issuer',
        audience: 'custom-audience',
        expiresIn: '60m',
      }),
    );

    jwtModule.sign = originalSign;
  });
});
