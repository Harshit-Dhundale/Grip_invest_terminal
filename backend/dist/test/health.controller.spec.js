"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const health_controller_1 = require("../src/health/health.controller");
describe('HealthController', () => {
    const prisma = { $queryRaw: jest.fn().mockResolvedValue([]) };
    it('reports service and db ok', async () => {
        const c = new health_controller_1.HealthController(prisma);
        const res = await c.health();
        expect(res).toMatchObject({
            status: 'up',
            db: 'up',
            service: 'backend',
            version: expect.any(String),
            time: expect.any(String),
        });
    });
});
//# sourceMappingURL=health.controller.spec.js.map