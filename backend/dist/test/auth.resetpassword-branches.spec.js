describe('resetPassword – attempts exceeded / invalid / success', () => {
    let OLD_ENV;
    beforeEach(() => {
        jest.resetModules();
        OLD_ENV = process.env;
        process.env = { ...OLD_ENV, OTP_MAX_ATTEMPTS: '5' };
    });
    afterEach(() => {
        process.env = OLD_ENV;
    });
    it('throws when attempt_count >= maxAttempts', async () => {
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
            password_reset_tokens: {
                findFirst: jest.fn().mockResolvedValue({
                    id: 't1',
                    user_id: 'u1',
                    otp_hash: 'hash',
                    attempt_count: 5,
                    expires_at: new Date(Date.now() + 10000),
                }),
                update: jest.fn(),
            },
        };
        const { AuthService } = require('../src/auth/auth.service');
        const { BadRequestException } = require('@nestjs/common');
        const svc = new AuthService(prisma, {});
        await expect(svc.resetPassword('test@example.com', '123456', 'NewPass123!')).rejects.toThrow(BadRequestException);
        await expect(svc.resetPassword('test@example.com', '123456', 'NewPass123!')).rejects.toThrow('OTP attempts exceeded');
        expect(prisma.password_reset_tokens.update).toHaveBeenCalledWith(expect.objectContaining({
            where: { id: 't1' },
            data: { used_at: expect.any(Date) },
        }));
    });
    it('increments attempt_count when OTP invalid', async () => {
        const bcrypt = require('bcryptjs');
        bcrypt.compare = jest.fn().mockResolvedValue(false);
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
            password_reset_tokens: {
                findFirst: jest.fn().mockResolvedValue({
                    id: 't1',
                    user_id: 'u1',
                    otp_hash: 'hash',
                    attempt_count: 2,
                    expires_at: new Date(Date.now() + 10000),
                }),
                update: jest.fn(),
            },
        };
        const { AuthService } = require('../src/auth/auth.service');
        const { BadRequestException } = require('@nestjs/common');
        const svc = new AuthService(prisma, {});
        await expect(svc.resetPassword('test@example.com', '999999', 'NewPass123!')).rejects.toThrow(BadRequestException);
        await expect(svc.resetPassword('test@example.com', '999999', 'NewPass123!')).rejects.toThrow('OTP invalid');
        expect(prisma.password_reset_tokens.update).toHaveBeenCalledWith(expect.objectContaining({
            where: { id: 't1' },
            data: { attempt_count: { increment: 1 } },
        }));
    });
    it('succeeds when OTP valid: deactivates token and updates password', async () => {
        const bcrypt = require('bcryptjs');
        bcrypt.compare = jest.fn().mockResolvedValue(true);
        bcrypt.hash = jest.fn().mockResolvedValue('new-hashed-password');
        const prisma = {
            users: {
                findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }),
                update: jest.fn().mockResolvedValue({}),
            },
            password_reset_tokens: {
                findFirst: jest.fn().mockResolvedValue({
                    id: 't1',
                    user_id: 'u1',
                    otp_hash: 'hash',
                    attempt_count: 1,
                    expires_at: new Date(Date.now() + 10000),
                }),
                update: jest.fn().mockResolvedValue({}),
            },
            $transaction: jest.fn((ops) => Promise.all(ops)),
        };
        const { AuthService } = require('../src/auth/auth.service');
        const svc = new AuthService(prisma, {});
        const result = await svc.resetPassword('test@example.com', '123456', 'NewPass123!');
        expect(result).toEqual({ ok: true });
        expect(bcrypt.compare).toHaveBeenCalledWith('123456', 'hash');
        expect(bcrypt.hash).toHaveBeenCalledWith('NewPass123!', 10);
        expect(prisma.$transaction).toHaveBeenCalled();
        expect(prisma.users.update).toHaveBeenCalledWith(expect.objectContaining({
            where: { id: 'u1' },
            data: { password_hash: 'new-hashed-password' },
        }));
        expect(prisma.password_reset_tokens.update).toHaveBeenCalledWith(expect.objectContaining({
            where: { id: 't1' },
            data: { used_at: expect.any(Date) },
        }));
    });
});
//# sourceMappingURL=auth.resetpassword-branches.spec.js.map