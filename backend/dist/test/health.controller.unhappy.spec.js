"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const health_controller_1 = require("../src/health/health.controller");
describe('HealthController – unhappy DB probe (optional)', () => {
    it('returns non-OK when DB probe fails', async () => {
        const prisma = { $queryRaw: jest.fn().mockRejectedValue(new Error('DB down')) };
        const c = new health_controller_1.HealthController(prisma);
        await expect(c.health()).rejects.toThrow();
    });
});
//# sourceMappingURL=health.controller.unhappy.spec.js.map