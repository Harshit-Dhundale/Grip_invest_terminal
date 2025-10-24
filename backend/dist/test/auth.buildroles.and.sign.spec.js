"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("../src/auth/auth.service");
const mockPrisma = {};
const mockAI = { suggestPasswordImprovements: jest.fn().mockResolvedValue([]) };
describe('AuthService small units', () => {
    it('buildRoles → admin', () => {
        process.env.ADMIN_EMAILS = 'admin@test.com,super@test.com';
        const svc = new auth_service_1.AuthService(mockPrisma, mockAI);
        expect(svc.buildRoles('admin@test.com')).toEqual(['admin']);
    });
    it('buildRoles → user', () => {
        process.env.ADMIN_EMAILS = 'admin@test.com';
        const svc = new auth_service_1.AuthService(mockPrisma, mockAI);
        expect(svc.buildRoles('normal@test.com')).toEqual(['user']);
    });
    it('sign() sets issuer/audience', () => {
        process.env.JWT_SECRET = 's';
        process.env.JWT_ISSUER = 'iss';
        process.env.JWT_AUDIENCE = 'aud';
        const svc = new auth_service_1.AuthService(mockPrisma, mockAI);
        const t = svc.sign({ sub: 'u1' });
        expect(typeof t).toBe('string');
    });
    it('buildRoles → admin when email in ADMIN_EMAILS; otherwise user', () => {
        const svc = new (require('../src/auth/auth.service').AuthService)({}, {});
        process.env.ADMIN_EMAILS = 'admin@a.com, root@b.com';
        expect(svc['buildRoles']('admin@a.com')).toEqual(['admin']);
        process.env.ADMIN_EMAILS = '';
        expect(svc['buildRoles']('someone@c.com')).toEqual(['user']);
    });
    it('sign uses JWT_* env overrides', () => {
        const jwt = require('jsonwebtoken');
        jwt.sign = jest.fn().mockReturnValue('T');
        const svc = new (require('../src/auth/auth.service').AuthService)({}, {});
        process.env.JWT_SECRET = 's';
        process.env.JWT_ISSUER = 'i';
        process.env.JWT_AUDIENCE = 'a';
        expect(svc.sign({ sub: 'x' })).toBe('T');
        expect(jwt.sign).toHaveBeenCalledWith({ sub: 'x' }, 's', expect.objectContaining({ issuer: 'i', audience: 'a' }));
    });
    it('sign() uses env **defaults** when JWT_* not set', () => {
        delete process.env.JWT_SECRET;
        delete process.env.JWT_ISSUER;
        delete process.env.JWT_AUDIENCE;
        const jwt = require('jsonwebtoken');
        const spy = jest.spyOn(jwt, 'sign');
        const { AuthService } = require('../src/auth/auth.service');
        new AuthService({}, {})['sign']({ sub: 'u' });
        expect(spy).toHaveBeenCalledWith(expect.any(Object), expect.any(String), expect.objectContaining({ issuer: 'gripinvest', audience: 'gripinvest-clients' }));
    });
    it('signup – with optional fields (first_name, last_name, risk_appetite)', async () => {
        const bcrypt = require('bcryptjs');
        bcrypt.hash = jest.fn().mockResolvedValue('hashed');
        const prisma = {
            users: {
                findUnique: jest.fn().mockResolvedValue(null),
                create: jest.fn().mockResolvedValue({ id: 'u1', email: 'new@test.com' }),
            },
            wallets: {
                create: jest.fn().mockResolvedValue({ id: 'w1', user_id: 'u1', balance: 0 }),
            },
        };
        const ai = { suggestPasswordImprovements: jest.fn().mockResolvedValue([]) };
        const { AuthService } = require('../src/auth/auth.service');
        const result = await new AuthService(prisma, ai).signup({
            email: 'new@test.com',
            password: 'Pass123!',
            first_name: 'John',
            last_name: 'Doe',
            risk_appetite: 'aggressive',
        });
        expect(result.user.id).toBe('u1');
        expect(prisma.users.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                first_name: 'John',
                last_name: 'Doe',
                risk_appetite: 'aggressive',
            }),
        }));
    });
    it('signup – email collision throws BadRequestException', async () => {
        const prisma = {
            users: {
                findUnique: jest.fn().mockResolvedValue({ id: 'existing', email: 'taken@test.com' }),
            },
        };
        const { AuthService } = require('../src/auth/auth.service');
        const { BadRequestException } = require('@nestjs/common');
        await expect(new AuthService(prisma, {}).signup({
            email: 'taken@test.com',
            password: 'Pass123!',
        })).rejects.toThrow(BadRequestException);
    });
});
//# sourceMappingURL=auth.buildroles.and.sign.spec.js.map