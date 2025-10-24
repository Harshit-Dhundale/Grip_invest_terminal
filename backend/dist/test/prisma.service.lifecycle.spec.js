"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_service_1 = require("../src/prisma/prisma.service");
describe('PrismaService lifecycle', () => {
    it('connect/disconnect', async () => {
        const svc = new prisma_service_1.PrismaService();
        const c = jest.spyOn(svc, '$connect').mockResolvedValue(undefined);
        const d = jest.spyOn(svc, '$disconnect').mockResolvedValue(undefined);
        await svc.onModuleInit();
        await svc.onModuleDestroy();
        expect(c).toHaveBeenCalled();
        expect(d).toHaveBeenCalled();
    });
});
//# sourceMappingURL=prisma.service.lifecycle.spec.js.map