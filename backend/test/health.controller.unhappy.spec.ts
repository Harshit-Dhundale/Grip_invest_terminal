// USE ONLY if HealthController constructor takes PrismaService.
// If not, skip this test to avoid false failures.
import { HealthController } from '../src/health/health.controller';

describe('HealthController – unhappy DB probe (optional)', () => {
  it('returns non-OK when DB probe fails', async () => {
    const prisma = { $queryRaw: jest.fn().mockRejectedValue(new Error('DB down')) } as any;
    const c = new HealthController(prisma);
    await expect(c.health()).rejects.toThrow();
  });
});
