// test/roles.guard.spec.ts
import { RolesGuard } from '../src/common/guards/roles.guard';
import { Reflector } from '@nestjs/core';

describe('RolesGuard', () => {
  const ctx: any = {
    switchToHttp: () => ({ getRequest: () => ({ user: { roles: ['admin'] } }) }),
    getHandler: () => ({}),
    getClass: () => ({}),
  };

  it('passes when user has role', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['admin']) } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('blocks when user lacks role', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['superadmin']) } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(ctx)).toBe(false);
  });

  it('returns true when no roles are required (metadata undefined)', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const noMetaCtx: any = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => ({ user: { roles: [] } }) }),
    };
    expect(guard.canActivate(noMetaCtx)).toBe(true);
  });
  it('returns true when no roles metadata is set', () => {
  const reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) } as any as Reflector;
  const guard = new RolesGuard(reflector);
  const ctx: any = { getHandler: () => ({}), getClass: () => ({}), switchToHttp: () => ({ getRequest: () => ({ user: { roles: [] } }) }) };
  expect(guard.canActivate(ctx)).toBe(true);
});
it('denies when user lacks required role', () => {
  const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['admin']) } as any;
  const { RolesGuard } = require('../src/common/guards/roles.guard');
  const guard = new RolesGuard(reflector);
  const ctx: any = {
    switchToHttp: () => ({ getRequest: () => ({ user: { roles: ['user'] } }) }),
    getHandler: () => ({}),
    getClass: () => ({}),
  };
  expect(guard.canActivate(ctx)).toBe(false);
});

it('allows when user has required role', () => {
  const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['admin']) } as any;
  const { RolesGuard } = require('../src/common/guards/roles.guard');
  const guard = new RolesGuard(reflector);
  const ctx: any = {
    switchToHttp: () => ({ getRequest: () => ({ user: { roles: ['admin'] } }) }),
    getHandler: () => ({}),
    getClass: () => ({}),
  };
  expect(guard.canActivate(ctx)).toBe(true);
});

it('denies when roles are required but req.user is missing', () => {
  const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['admin']) } as any;
  const { RolesGuard } = require('../src/common/guards/roles.guard');
  const guard = new RolesGuard(reflector);
  const ctx: any = { switchToHttp: () => ({ getRequest: () => ({}) }), getHandler:()=>({}), getClass:()=>({}) };
  expect(guard.canActivate(ctx)).toBe(false);
});

it('Roles decorator sets metadata via reflect-metadata', () => {
  require('reflect-metadata');
  const { ROLES_KEY, Roles } = require('../src/common/decorators/roles.decorator');
  class T { m() {} }
  const descriptor = Object.getOwnPropertyDescriptor(T.prototype, 'm')!;
  // Apply returned decorator as Nest does (method-level => descriptor.value)
  Roles('admin','user')(T.prototype, 'm', descriptor);
  const roles = (Reflect as any).getMetadata(ROLES_KEY, T.prototype.m);
  expect(roles).toEqual(['admin','user']);
});
});
