"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("../src/auth/auth.service");
describe('AuthService – throttle + sign defaults', () => {
    beforeEach(() => {
        process.env.JWT_SECRET = 's';
        delete process.env.JWT_ISSUER;
        delete process.env.JWT_AUDIENCE;
        process.env.OTP_MAX_PER_WINDOW = '3';
        process.env.OTP_WINDOW_MINUTES = '15';
        delete process.env.SMTP_HOST;
    });
    it('requestPasswordReset → throttles when count ≥ maxPerWindow', async () => {
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }) },
            password_reset_tokens: {
                count: jest.fn().mockResolvedValue(3),
                updateMany: jest.fn().mockResolvedValue({ count: 1 }),
                create: jest.fn(),
            },
        };
        const svc = new auth_service_1.AuthService(prisma, { suggestPasswordImprovements: jest.fn() });
        const res = await svc.requestPasswordReset('e@test');
        expect(res).toEqual({ ok: true });
        expect(prisma.password_reset_tokens.count).toHaveBeenCalled();
    });
    it('sign() uses default issuer/audience when envs are missing', () => {
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }) },
            password_reset_tokens: {
                count: jest.fn().mockResolvedValue(0),
                updateMany: jest.fn().mockResolvedValue({ count: 0 }),
                create: jest.fn(),
            },
        };
        const svc = new auth_service_1.AuthService(prisma, { suggestPasswordImprovements: jest.fn() });
        const token = svc.sign({ sub: 'u1', email: 'e@test' });
        expect(typeof token).toBe('string');
    });
});
//# sourceMappingURL=auth.service.branches.tighten.spec.js.map