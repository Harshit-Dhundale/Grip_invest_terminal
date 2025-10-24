describe('SMTP: secure/non-secure with/without auth', () => {
    let OLD_ENV;
    beforeEach(() => {
        jest.resetModules();
        OLD_ENV = process.env;
        process.env = { ...OLD_ENV };
    });
    afterEach(() => {
        process.env = OLD_ENV;
    });
    it('PORT=465 → secure:true with auth', async () => {
        process.env.SMTP_HOST = 'smtp.example.com';
        process.env.SMTP_PORT = '465';
        process.env.SMTP_USER = 'user@example.com';
        process.env.SMTP_PASS = 'password123';
        process.env.SMTP_FROM = 'noreply@example.com';
        const bcrypt = require('bcryptjs');
        bcrypt.hash = jest.fn().mockResolvedValue('hashed-otp');
        const sendMailMock = jest.fn().mockResolvedValue({});
        const createTransportMock = jest.fn().mockReturnValue({ sendMail: sendMailMock });
        const nodemailer = require('nodemailer');
        nodemailer.default = { createTransport: createTransportMock };
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
            password_reset_tokens: {
                count: jest.fn().mockResolvedValue(0),
                updateMany: jest.fn(),
                create: jest.fn().mockResolvedValue({}),
            },
        };
        const { AuthService } = require('../src/auth/auth.service');
        const svc = new AuthService(prisma, {});
        await svc.requestPasswordReset('test@example.com');
        expect(createTransportMock).toHaveBeenCalledWith(expect.objectContaining({
            host: 'smtp.example.com',
            port: 465,
            secure: true,
            auth: { user: 'user@example.com', pass: 'password123' },
            requireTLS: false,
        }));
        expect(sendMailMock).toHaveBeenCalledWith(expect.objectContaining({
            from: 'noreply@example.com',
            to: 'test@example.com',
            subject: 'Your GripInvest OTP',
        }));
    });
    it('PORT=587 → secure:false without auth', async () => {
        process.env.SMTP_HOST = 'smtp.example.com';
        process.env.SMTP_PORT = '587';
        delete process.env.SMTP_USER;
        delete process.env.SMTP_PASS;
        const bcrypt = require('bcryptjs');
        bcrypt.hash = jest.fn().mockResolvedValue('hashed-otp');
        const sendMailMock = jest.fn().mockResolvedValue({});
        const createTransportMock = jest.fn().mockReturnValue({ sendMail: sendMailMock });
        const nodemailer = require('nodemailer');
        nodemailer.default = { createTransport: createTransportMock };
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'test@example.com' }) },
            password_reset_tokens: {
                count: jest.fn().mockResolvedValue(0),
                updateMany: jest.fn(),
                create: jest.fn().mockResolvedValue({}),
            },
        };
        const { AuthService } = require('../src/auth/auth.service');
        const svc = new AuthService(prisma, {});
        await svc.requestPasswordReset('test@example.com');
        expect(createTransportMock).toHaveBeenCalledWith(expect.objectContaining({
            host: 'smtp.example.com',
            port: 587,
            secure: false,
            auth: undefined,
            requireTLS: true,
        }));
        expect(sendMailMock).toHaveBeenCalled();
    });
});
//# sourceMappingURL=auth.smtp-matrix.spec.js.map