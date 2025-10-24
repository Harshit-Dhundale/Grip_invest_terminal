"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("../src/auth/auth.service");
const nodemailer_1 = __importDefault(require("nodemailer"));
jest.mock('nodemailer', () => {
    const sendMail = jest.fn().mockResolvedValue({ messageId: 'mock-id' });
    const createTransport = jest.fn(() => ({ sendMail }));
    return { __esModule: true, default: { createTransport }, createTransport, sendMail };
});
const prisma = {
    users: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
    },
    wallets: {
        create: jest.fn(),
    },
    password_reset_tokens: {
        count: jest.fn(),
        updateMany: jest.fn(),
        create: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
    },
    $transaction: (ops) => typeof ops === 'function' ? ops(prisma) : Promise.all(ops),
};
const ai = { suggestPasswordImprovements: jest.fn().mockResolvedValue([]) };
describe('AuthService – SMTP branch + OTP email', () => {
    const OLD_ENV = { ...process.env };
    afterEach(() => {
        jest.clearAllMocks();
        process.env = { ...OLD_ENV };
    });
    it('sends email via nodemailer when SMTP is configured', async () => {
        var _a, _b, _c, _d, _e, _f, _g;
        const email = 'e@test';
        process.env.SMTP_HOST = 'smtp.test';
        process.env.SMTP_PORT = '587';
        process.env.SMTP_USER = 'user';
        process.env.SMTP_PASS = 'pass';
        process.env.SMTP_FROM = 'no-reply@gripinvest.in';
        process.env.OTP_WINDOW_MINUTES = '10';
        prisma.users.findUnique.mockResolvedValue({ id: 'u1', email });
        prisma.password_reset_tokens.count.mockResolvedValue(0);
        prisma.password_reset_tokens.create.mockResolvedValue({ id: 't1' });
        const svc = new auth_service_1.AuthService(prisma, ai);
        const res = await svc.requestPasswordReset(email);
        expect(res).toEqual({ ok: true });
        const ctor = (_b = (_a = nodemailer_1.default.default) === null || _a === void 0 ? void 0 : _a.createTransport) !== null && _b !== void 0 ? _b : nodemailer_1.default.createTransport;
        expect(ctor).toHaveBeenCalled();
        const transport = (_f = (_e = (_d = (_c = nodemailer_1.default.default) === null || _c === void 0 ? void 0 : _c.createTransport) === null || _d === void 0 ? void 0 : _d.mock.results[0]) === null || _e === void 0 ? void 0 : _e.value) !== null && _f !== void 0 ? _f : (_g = nodemailer_1.default.createTransport.mock.results[0]) === null || _g === void 0 ? void 0 : _g.value;
        expect(transport.sendMail).toHaveBeenCalledWith(expect.objectContaining({
            to: email,
            text: expect.stringMatching(/valid\s+\d+\s+minutes/i),
        }));
    });
    it('login succeeds and returns token (admin roles path)', async () => {
        var _a;
        const bcryptMod = require('bcryptjs');
        if ((_a = bcryptMod.default) === null || _a === void 0 ? void 0 : _a.compare) {
            jest.spyOn(bcryptMod.default, 'compare').mockResolvedValue(true);
        }
        else {
            jest.spyOn(bcryptMod, 'compare').mockResolvedValue(true);
        }
        const jwt = require('jsonwebtoken');
        jwt.sign = jest.fn().mockReturnValue('T');
        process.env.ADMIN_EMAILS = 'admin@test.com';
        const prisma = { users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'admin@test.com', first_name: 'A', password_hash: 'hash' }) } };
        const { AuthService } = require('../src/auth/auth.service');
        const svc = new AuthService(prisma, {});
        const out = await svc.login({ email: 'admin@test.com', password: 'p' });
        expect(out.token).toBe('T');
        expect(jwt.sign).toHaveBeenCalled();
    });
});
//# sourceMappingURL=auth.service.spec.js.map