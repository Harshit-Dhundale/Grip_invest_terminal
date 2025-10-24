"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("../src/auth/auth.service");
const ai_service_1 = require("../src/ai/ai.service");
describe('AuthService OTP non-disclosure', () => {
    const prisma = {
        users: { findUnique: jest.fn() },
        password_reset_tokens: { create: jest.fn() },
    };
    const svc = new auth_service_1.AuthService(prisma, new ai_service_1.AIService());
    it('does not disclose if email is unknown', async () => {
        prisma.users.findUnique.mockResolvedValue(null);
        const res = await svc.requestPasswordReset('nobody@example.com');
        expect(res).toEqual({ ok: true });
    });
});
//# sourceMappingURL=auth.otp.spec.js.map