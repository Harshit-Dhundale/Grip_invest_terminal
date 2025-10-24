"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const roles_guard_1 = require("../src/common/guards/roles.guard");
describe('RolesGuard', () => {
    const ctx = {
        switchToHttp: () => ({ getRequest: () => ({ user: { roles: ['admin'] } }) }),
        getHandler: () => ({}),
        getClass: () => ({}),
    };
    it('passes when user has role', () => {
        const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['admin']) };
        const guard = new roles_guard_1.RolesGuard(reflector);
        expect(guard.canActivate(ctx)).toBe(true);
    });
    it('blocks when user lacks role', () => {
        const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['superadmin']) };
        const guard = new roles_guard_1.RolesGuard(reflector);
        expect(guard.canActivate(ctx)).toBe(false);
    });
    it('returns true when no roles are required (metadata undefined)', () => {
        const reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) };
        const guard = new roles_guard_1.RolesGuard(reflector);
        const noMetaCtx = {
            getHandler: () => ({}),
            getClass: () => ({}),
            switchToHttp: () => ({ getRequest: () => ({ user: { roles: [] } }) }),
        };
        expect(guard.canActivate(noMetaCtx)).toBe(true);
    });
    it('returns true when no roles metadata is set', () => {
        const reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) };
        const guard = new roles_guard_1.RolesGuard(reflector);
        const ctx = { getHandler: () => ({}), getClass: () => ({}), switchToHttp: () => ({ getRequest: () => ({ user: { roles: [] } }) }) };
        expect(guard.canActivate(ctx)).toBe(true);
    });
    it('denies when user lacks required role', () => {
        const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['admin']) };
        const { RolesGuard } = require('../src/common/guards/roles.guard');
        const guard = new RolesGuard(reflector);
        const ctx = {
            switchToHttp: () => ({ getRequest: () => ({ user: { roles: ['user'] } }) }),
            getHandler: () => ({}),
            getClass: () => ({}),
        };
        expect(guard.canActivate(ctx)).toBe(false);
    });
    it('allows when user has required role', () => {
        const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['admin']) };
        const { RolesGuard } = require('../src/common/guards/roles.guard');
        const guard = new RolesGuard(reflector);
        const ctx = {
            switchToHttp: () => ({ getRequest: () => ({ user: { roles: ['admin'] } }) }),
            getHandler: () => ({}),
            getClass: () => ({}),
        };
        expect(guard.canActivate(ctx)).toBe(true);
    });
    it('denies when roles are required but req.user is missing', () => {
        const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['admin']) };
        const { RolesGuard } = require('../src/common/guards/roles.guard');
        const guard = new RolesGuard(reflector);
        const ctx = { switchToHttp: () => ({ getRequest: () => ({}) }), getHandler: () => ({}), getClass: () => ({}) };
        expect(guard.canActivate(ctx)).toBe(false);
    });
    it('Roles decorator sets metadata via reflect-metadata', () => {
        require('reflect-metadata');
        const { ROLES_KEY, Roles } = require('../src/common/decorators/roles.decorator');
        class T {
            m() { }
        }
        const descriptor = Object.getOwnPropertyDescriptor(T.prototype, 'm');
        Roles('admin', 'user')(T.prototype, 'm', descriptor);
        const roles = Reflect.getMetadata(ROLES_KEY, T.prototype.m);
        expect(roles).toEqual(['admin', 'user']);
    });
});
//# sourceMappingURL=roles.guard.spec.js.map