"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("../src/auth/auth.service");
function makePrismaMock() {
    return {
        users: {
            findUnique: jest.fn(),
            update: jest.fn(),
        },
        password_reset_tokens: {
            count: jest.fn(),
            updateMany: jest.fn(),
            create: jest.fn(),
            findFirst: jest.fn(),
            update: jest.fn(),
        },
        $transaction: (ops) => Array.isArray(ops) ? Promise.all(ops) : ops(null),
    };
}
describe('AuthService password reset flow (no SMTP)', () => {
    const prisma = makePrismaMock();
    const ai = { suggestPasswordImprovements: jest.fn().mockResolvedValue('ok') };
    const svc = new auth_service_1.AuthService(prisma, ai);
    beforeEach(() => {
        jest.resetAllMocks();
        delete process.env.SMTP_HOST;
    });
    it('requestPasswordReset soft-throttles and logs OTP to console if no SMTP', async () => {
        const user = { id: 'u1', email: 'u@e.com' };
        prisma.users.findUnique.mockResolvedValue(user);
        prisma.password_reset_tokens.count.mockResolvedValue(0);
        prisma.password_reset_tokens.updateMany.mockResolvedValue({ count: 0 });
        prisma.password_reset_tokens.create.mockResolvedValue({});
        const spy = jest.spyOn(console, 'log').mockImplementation(() => { });
        const res = await svc.requestPasswordReset(user.email);
        expect(res).toEqual({ ok: true });
        expect(spy).toHaveBeenCalled();
        spy.mockRestore();
    });
    it('resetPassword denies invalid OTP and increments attempts', async () => {
        const user = { id: 'u1', email: 'u@e.com', password_hash: 'x' };
        prisma.users.findUnique.mockResolvedValue(user);
        prisma.password_reset_tokens.findFirst.mockResolvedValue({
            id: 't1', user_id: 'u1', otp_hash: await (await Promise.resolve().then(() => __importStar(require('bcryptjs')))).hash('654321', 10),
            used_at: null, expires_at: new Date(Date.now() + 60000), attempt_count: 0,
        });
        await expect(svc.resetPassword(user.email, '123456', 'NewPass!1'))
            .rejects.toThrow('OTP invalid');
        expect(prisma.password_reset_tokens.update).toHaveBeenCalled();
    });
    it('resetPassword increments attempts and refuses after max', async () => {
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }) },
            password_reset_tokens: {
                findFirst: jest.fn().mockResolvedValue({
                    id: 't1', user_id: 'u1', used_at: null,
                    expires_at: new Date(Date.now() + 60000),
                    attempt_count: 4,
                    otp_hash: 'hash',
                }),
                update: jest.fn(),
            },
        };
        jest.mock('bcryptjs', () => ({ __esModule: true, default: { compare: jest.fn().mockResolvedValue(false) } }));
        process.env.OTP_MAX_ATTEMPTS = '5';
        const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
        await expect(svc.resetPassword('e@test', 'wrong', 'New$Pass1')).rejects.toThrow();
        expect(prisma.password_reset_tokens.update).toHaveBeenCalled();
    });
    it('resetPassword rejects when attempts exceeded', async () => {
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }) },
            password_reset_tokens: {
                findFirst: jest.fn().mockResolvedValue({
                    id: 't1', user_id: 'u1', used_at: null,
                    expires_at: new Date(Date.now() + 60000),
                    attempt_count: 5, otp_hash: 'h'
                }),
                update: jest.fn(),
            },
        };
        process.env.OTP_MAX_ATTEMPTS = '5';
        const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
        await expect(svc.resetPassword('e@test', 'x', 'NewPass1!')).rejects.toThrow();
    });
});
//# sourceMappingURL=auth.password.spec.js.map