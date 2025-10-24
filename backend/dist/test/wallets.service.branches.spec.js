"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const wallets_service_1 = require("../src/wallets/wallets.service");
const client_1 = require("@prisma/client");
describe('WalletsService branches', () => {
    const prisma = {
        idempotency_keys: { findUnique: jest.fn(), create: jest.fn() },
        wallets: { update: jest.fn() },
        $transaction: (fn) => fn(prisma),
    };
    it('topup invalid amount', async () => {
        const s = new wallets_service_1.WalletsService(prisma);
        await expect(s.topup('u', 0)).rejects.toThrow('Amount must be positive');
    });
    it('topupIdempotent P2002 race', async () => {
        const s = new wallets_service_1.WalletsService(prisma);
        prisma.idempotency_keys.findUnique.mockResolvedValue(null);
        prisma.wallets.update.mockResolvedValue({ balance: new client_1.Prisma.Decimal(150) });
        prisma.idempotency_keys.create.mockRejectedValueOnce({ code: 'P2002' });
        prisma.idempotency_keys.findUnique.mockResolvedValueOnce({ response: { ok: true, balance: '150' } });
        const res = await s.topupIdempotent('u', 50, 'K');
        expect(res.balance).toBe('150');
    });
});
//# sourceMappingURL=wallets.service.branches.spec.js.map