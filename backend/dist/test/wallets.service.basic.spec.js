"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const wallets_service_1 = require("../src/wallets/wallets.service");
const client_1 = require("@prisma/client");
const common_1 = require("@nestjs/common");
describe('WalletsService – basic topup()', () => {
    it('throws on invalid amount', async () => {
        const prisma = { wallets: { update: jest.fn() } };
        const svc = new wallets_service_1.WalletsService(prisma);
        await expect(svc.topup('U1', 0)).rejects.toThrow(common_1.BadRequestException);
    });
    it('increments balance on valid amount', async () => {
        const prisma = { wallets: { update: jest.fn().mockResolvedValue({ balance: new client_1.Prisma.Decimal(200) }) } };
        const svc = new wallets_service_1.WalletsService(prisma);
        const out = await svc.topup('U1', 50);
        expect(prisma.wallets.update).toHaveBeenCalled();
        expect(out.balance.toString()).toBe('200');
    });
    it('get returns a wallet by user_id', async () => {
        const prisma = { wallets: { findUnique: jest.fn().mockResolvedValue({ user_id: 'u', balance: 0 }) } };
        const { WalletsService } = require('../src/wallets/wallets.service');
        const svc = new WalletsService(prisma);
        await expect(svc.get('u')).resolves.toEqual({ user_id: 'u', balance: 0 });
    });
});
//# sourceMappingURL=wallets.service.basic.spec.js.map