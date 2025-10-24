"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const auth_service_1 = require("../src/auth/auth.service");
jest.mock('bcryptjs', () => ({
    hash: jest.fn().mockResolvedValue('h'),
    compare: jest.fn().mockResolvedValue(false),
}));
const prisma = {
    users: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
    },
    wallets: {
        create: jest.fn(),
    },
    $transaction: jest.fn((ops) => Promise.all(ops)),
};
const ai = { suggestPasswordImprovements: jest.fn().mockResolvedValue(['ok']) };
describe('AuthService signup/login', () => {
    it('signup creates user + wallet', async () => {
        prisma.users.findUnique.mockResolvedValue(null);
        prisma.users.create.mockResolvedValue({ id: 'u1', email: 'e@test', first_name: 'F' });
        prisma.wallets.create.mockResolvedValue({ id: 'w1' });
        const svc = new auth_service_1.AuthService(prisma, ai);
        const res = await svc.signup({ first_name: 'F', email: 'e@test', password: 'P1' });
        expect(res.user.id).toBe('u1');
        expect(prisma.wallets.create).toHaveBeenCalled();
    });
    it('login invalid password throws', async () => {
        prisma.users.findUnique.mockResolvedValue({ id: 'u1', email: 'e@test', password_hash: 'h' });
        const svc = new auth_service_1.AuthService(prisma, ai);
        await expect(svc.login({ email: 'e@test', password: 'x' })).rejects.toThrow();
    });
});
//# sourceMappingURL=auth.signup.login.edges.spec.js.map