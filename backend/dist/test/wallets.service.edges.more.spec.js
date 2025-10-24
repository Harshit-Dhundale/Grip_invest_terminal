"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const wallets_service_1 = require("../src/wallets/wallets.service");
const common_1 = require("@nestjs/common");
describe('WalletsService – edges', () => {
    it('topup → rejects non-positive amount', async () => {
        const prisma = { wallets: { update: jest.fn() } };
        const svc = new wallets_service_1.WalletsService(prisma);
        await expect(svc.topup('u1', 0)).rejects.toBeInstanceOf(common_1.BadRequestException);
    });
    it('topupIdempotent → returns existing stored response when key reused', async () => {
        const prisma = {
            idempotency_keys: { findUnique: jest.fn().mockResolvedValue({ response: { ok: true, balance: '123' } }) },
            wallets: { update: jest.fn() },
        };
        const svc = new wallets_service_1.WalletsService(prisma);
        const out = await svc.topupIdempotent('u1', 100, 'K1');
        expect(out).toEqual({ ok: true, balance: '123' });
    });
    it('topupIdempotent returns stored response immediately (early replay)', async () => {
        const prisma = {
            idempotency_keys: {
                findUnique: jest.fn().mockResolvedValue({ response: { ok: true, balance: '10' } }),
            },
        };
        const svc = new (require('../src/wallets/wallets.service').WalletsService)(prisma);
        await expect(svc.topupIdempotent('u', 1, 'k')).resolves.toEqual({ ok: true, balance: '10' });
    });
    it('topupIdempotent rejects invalid amount', async () => {
        const prisma = { idempotency_keys: { findUnique: jest.fn().mockResolvedValue(null) } };
        const svc = new (require('../src/wallets/wallets.service').WalletsService)(prisma);
        await expect(svc.topupIdempotent('u', 0, 'k')).rejects.toThrow('Amount must be positive');
        await expect(svc.topupIdempotent('u', -10, 'k2')).rejects.toThrow('Amount must be positive');
    });
    it('topupIdempotent rethrows non-P2002 errors', async () => {
        const prisma = {
            idempotency_keys: { findUnique: jest.fn().mockResolvedValue(null) },
            $transaction: jest.fn().mockRejectedValue(new Error('Network error')),
        };
        const svc = new (require('../src/wallets/wallets.service').WalletsService)(prisma);
        await expect(svc.topupIdempotent('u', 100, 'k-fail')).rejects.toThrow('Network error');
    });
});
//# sourceMappingURL=wallets.service.edges.more.spec.js.map