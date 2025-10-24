"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_service_1 = require("../src/prisma/prisma.service");
describe('PrismaService lifecycle', () => {
    it('onModuleInit / onModuleDestroy call $connect/$disconnect, enableShutdownHooks wires beforeExit via process.once', async () => {
        const svc = new prisma_service_1.PrismaService();
        const connectSpy = jest.spyOn(svc, '$connect').mockResolvedValue(undefined);
        const disconnectSpy = jest.spyOn(svc, '$disconnect').mockResolvedValue(undefined);
        const onceSpy = jest
            .spyOn(process, 'once')
            .mockImplementation((event, _listener) => {
            expect(event).toBe('beforeExit');
            return process;
        });
        const app = { close: jest.fn() };
        await svc.onModuleInit();
        await svc.onModuleDestroy();
        await svc.enableShutdownHooks(app);
        expect(connectSpy).toHaveBeenCalled();
        expect(disconnectSpy).toHaveBeenCalled();
        expect(onceSpy).toHaveBeenCalledWith('beforeExit', expect.any(Function));
    });
});
//# sourceMappingURL=prisma.service.spec.js.map