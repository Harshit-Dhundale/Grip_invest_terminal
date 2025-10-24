"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_service_1 = require("../src/prisma/prisma.service");
let originalOnce;
beforeEach(() => {
    originalOnce = process.once;
});
afterEach(() => {
    process.once = originalOnce;
});
describe('PrismaService – process hook executes', () => {
    it('stores handler and can be invoked', async () => {
        let stored;
        process.once = jest.fn((event, cb) => {
            if (event === 'beforeExit')
                stored = cb;
            return process;
        });
        const app = { close: jest.fn() };
        const svc = new prisma_service_1.PrismaService();
        await svc.enableShutdownHooks(app);
        expect(typeof stored).toBe('function');
        await stored(0);
        expect(app.close).toHaveBeenCalled();
    });
});
//# sourceMappingURL=prisma.service.hook.exec.spec.js.map