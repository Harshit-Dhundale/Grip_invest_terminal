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
    users: { findUnique: jest.fn() },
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
describe('AuthService OTP SMTP branches', () => {
    const OLD_ENV = { ...process.env };
    beforeEach(() => {
        jest.clearAllMocks();
        process.env = { ...OLD_ENV };
    });
    afterAll(() => {
        process.env = { ...OLD_ENV };
    });
    it('requestPasswordReset → SMTP branch', async () => {
        var _a, _b, _c, _d, _e, _f, _g;
        process.env.SMTP_HOST = 'smtp.test';
        process.env.SMTP_PORT = '587';
        prisma.users.findUnique.mockResolvedValue({ id: 'u1', email: 'e@test' });
        prisma.password_reset_tokens.count.mockResolvedValue(0);
        prisma.password_reset_tokens.create.mockResolvedValue({});
        const svc = new auth_service_1.AuthService(prisma, ai);
        const out = await svc.requestPasswordReset('e@test');
        expect(out).toEqual({ ok: true });
        const ctor = (_b = (_a = nodemailer_1.default.default) === null || _a === void 0 ? void 0 : _a.createTransport) !== null && _b !== void 0 ? _b : nodemailer_1.default.createTransport;
        expect(ctor).toHaveBeenCalled();
        const transport = (_f = (_e = (_d = (_c = nodemailer_1.default.default) === null || _c === void 0 ? void 0 : _c.createTransport) === null || _d === void 0 ? void 0 : _d.mock.results[0]) === null || _e === void 0 ? void 0 : _e.value) !== null && _f !== void 0 ? _f : (_g = nodemailer_1.default.createTransport.mock.results[0]) === null || _g === void 0 ? void 0 : _g.value;
        expect(transport.sendMail).toHaveBeenCalled();
    });
    it('requestPasswordReset → no SMTP branch', async () => {
        delete process.env.SMTP_HOST;
        delete process.env.SMTP_PORT;
        const log = jest.spyOn(console, 'log').mockImplementation(() => { });
        prisma.users.findUnique.mockResolvedValue({ id: 'u1', email: 'e@test' });
        prisma.password_reset_tokens.count.mockResolvedValue(0);
        prisma.password_reset_tokens.create.mockResolvedValue({});
        const svc = new auth_service_1.AuthService(prisma, ai);
        const out = await svc.requestPasswordReset('e@test');
        expect(out).toEqual({ ok: true });
        expect(log).toHaveBeenCalled();
        log.mockRestore();
    });
    it('resetPassword → attempts exceeded', async () => {
        prisma.users.findUnique.mockResolvedValue({ id: 'u1' });
        prisma.password_reset_tokens.findFirst.mockResolvedValue({
            id: 't1',
            attempt_count: 99,
            expires_at: new Date(Date.now() + 60000),
        });
        const svc = new auth_service_1.AuthService(prisma, ai);
        await expect(svc.resetPassword('e@test', '000000', 'NewP')).rejects.toThrow('OTP attempts exceeded');
    });
});
//# sourceMappingURL=auth.otp.smtp.branches.spec.js.map