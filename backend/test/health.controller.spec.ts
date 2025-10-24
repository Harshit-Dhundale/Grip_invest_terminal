import { HealthController } from '../src/health/health.controller';

describe('HealthController', () => {
  const prisma: any = { $queryRaw: jest.fn().mockResolvedValue([]) };
  it('reports service and db ok', async () => {
    const c = new HealthController(prisma);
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
