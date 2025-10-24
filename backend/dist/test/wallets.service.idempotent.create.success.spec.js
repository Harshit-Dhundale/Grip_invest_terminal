"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const wallets_service_1 = require("../src/wallets/wallets.service");
const client_1 = require("@prisma/client");
describe('WalletsService – idempotent new key success', () => {
    it('creates key and returns fresh response when no existing key and no P2002', async () => {
        const prisma = {
            idempotency_keys: {
                findUnique: jest.fn().mockResolvedValue(null),
                create: jest.fn().mockResolvedValue({ id: 'K1' }),
            },
            wallets: { update: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(200) }) },
            $transaction: (fn) => fn(prisma),
        };
        const svc = new wallets_service_1.WalletsService(prisma);
        const out = await svc.topupIdempotent('u1', 100, 'K1');
        expect(out).toEqual({ ok: true, balance: '200' });
    });
});
//# sourceMappingURL=wallets.service.idempotent.create.success.spec.js.map