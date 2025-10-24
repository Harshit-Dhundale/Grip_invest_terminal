// test/prisma.service.lifecycle.spec.ts
import { PrismaService } from '../src/prisma/prisma.service';

describe('PrismaService lifecycle', () => {
  it('connect/disconnect', async () => {
    const svc = new PrismaService();
    const c = jest.spyOn(svc, '$connect' as any).mockResolvedValue(undefined as any);
    const d = jest.spyOn(svc, '$disconnect' as any).mockResolvedValue(undefined as any);
    await svc.onModuleInit();
    await svc.onModuleDestroy();
    expect(c).toHaveBeenCalled();
    expect(d).toHaveBeenCalled();
  });
});
