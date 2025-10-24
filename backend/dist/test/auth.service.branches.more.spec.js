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
const common_1 = require("@nestjs/common");
jest.mock('bcryptjs', () => ({
    hash: jest.fn().mockResolvedValue('hashed'),
    compare: jest.fn().mockResolvedValue(true),
}));
const bcrypt = __importStar(require("bcryptjs"));
const mkPrisma = (over = {}) => ({
    users: {
        findUnique: jest.fn(),
        update: jest.fn(),
        ...(over.users || {}),
    },
    wallets: {
        create: jest.fn(),
        ...(over.wallets || {}),
    },
    password_reset_tokens: {
        findFirst: jest.fn(),
        update: jest.fn(),
        ...(over.password_reset_tokens || {}),
    },
    $transaction: (ops) => Array.isArray(ops) ? Promise.all(ops) : ops,
    ...over,
});
describe('AuthService – extra branches', () => {
    beforeEach(() => {
        jest.resetAllMocks();
        process.env.ADMIN_EMAILS = '';
        process.env.JWT_SECRET = 's';
        process.env.JWT_ISSUER = 'iss';
        process.env.JWT_AUDIENCE = 'aud';
    });
    it('login → Unauthorized when password mismatch (hits negative branch)', async () => {
        const prisma = mkPrisma({
            users: {
                findUnique: jest.fn().mockResolvedValue({
                    id: 'u1', email: 'a@b', first_name: 'A', password_hash: 'hash',
                }),
            },
        });
        bcrypt.compare.mockResolvedValueOnce(false);
        const svc = new auth_service_1.AuthService(prisma, { suggestPasswordImprovements: jest.fn() });
        await expect(svc.login({ email: 'a@b', password: 'bad' }))
            .rejects.toBeInstanceOf(common_1.UnauthorizedException);
    });
    it('resetPassword → commits user update and token used_at (hits success end-of-method)', async () => {
        const now = new Date();
        const prisma = mkPrisma({
            users: {
                findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'e@test' }),
                update: jest.fn().mockResolvedValue({}),
            },
            password_reset_tokens: {
                findFirst: jest.fn().mockResolvedValue({
                    id: 't1',
                    user_id: 'u1',
                    used_at: null,
                    expires_at: new Date(now.getTime() + 60000),
                    attempt_count: 0,
                    otp_hash: 'hashed-otp',
                }),
                update: jest.fn().mockResolvedValue({}),
            },
        });
        bcrypt.compare.mockResolvedValueOnce(true);
        const svc = new auth_service_1.AuthService(prisma, { suggestPasswordImprovements: jest.fn() });
        const out = await svc.resetPassword('e@test', '123456', 'NewStrongPass!');
        expect(out).toEqual({ ok: true });
        expect(prisma.users.update).toHaveBeenCalledTimes(1);
        expect(prisma.password_reset_tokens.update).toHaveBeenCalledTimes(1);
    });
    it('requestPasswordReset throttles when count >= max', async () => {
        const prisma = {
            users: { findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'x@x.com' }) },
            password_reset_tokens: {
                count: jest.fn().mockResolvedValue(3),
                updateMany: jest.fn().mockResolvedValue({}),
                create: jest.fn(),
            },
        };
        process.env.OTP_MAX_PER_WINDOW = '2';
        const svc = new (require('../src/auth/auth.service').AuthService)(prisma, { suggestPasswordImprovements: jest.fn() });
        await expect(svc.requestPasswordReset('x@x.com')).resolves.toEqual({ ok: true });
        expect(prisma.password_reset_tokens.count).toHaveBeenCalled();
    });
});
//# sourceMappingURL=auth.service.branches.more.spec.js.map