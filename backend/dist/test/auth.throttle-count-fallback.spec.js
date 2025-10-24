describe('requestPasswordReset – .count present throttles', () => {
    let OLD_ENV;
    beforeEach(() => {
        jest.resetModules();
        OLD_ENV = process.env;
        process.env = { ...OLD_ENV, OTP_MAX_PER_WINDOW: '2' };
    });
    afterEach(() => {
        process.env = OLD_ENV;
    });
    it('throttles when .count() returns >= maxPerWindow', async () => {
        const bcrypt = require('bcryptjs');
        bcrypt.hash = jest.fn().mockResolvedValue('hashed-otp');
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
            password_reset_tokens: {
                count: jest.fn().mockResolvedValue(2),
                updateMany: jest.fn(),
                create: jest.fn(),
            },
        };
        const { AuthService } = require('../src/auth/auth.service');
        const svc = new AuthService(prisma, {});
        const result = await svc.requestPasswordReset('test@example.com');
        expect(result).toEqual({ ok: true });
        expect(prisma.password_reset_tokens.count).toHaveBeenCalled();
        expect(prisma.password_reset_tokens.create).not.toHaveBeenCalled();
    });
});
describe('requestPasswordReset – count fallback via findMany', () => {
    let OLD_ENV;
    beforeEach(() => {
        jest.resetModules();
        OLD_ENV = process.env;
        process.env = { ...OLD_ENV, OTP_MAX_PER_WINDOW: '3' };
    });
    afterEach(() => {
        process.env = OLD_ENV;
    });
    it('uses findMany().length when .count is missing', async () => {
        const bcrypt = require('bcryptjs');
        bcrypt.hash = jest.fn().mockResolvedValue('hashed-otp');
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
            password_reset_tokens: {
                findMany: jest.fn().mockResolvedValue([{ id: 't1' }, { id: 't2' }]),
                updateMany: jest.fn(),
                create: jest.fn().mockResolvedValue({}),
            },
        };
        const { AuthService } = require('../src/auth/auth.service');
        const svc = new AuthService(prisma, {});
        const result = await svc.requestPasswordReset('test@example.com');
        expect(result).toEqual({ ok: true });
        expect(prisma.password_reset_tokens.findMany).toHaveBeenCalled();
        expect(prisma.password_reset_tokens.create).toHaveBeenCalled();
    });
});
//# sourceMappingURL=auth.throttle-count-fallback.spec.js.map