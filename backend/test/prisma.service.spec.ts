// test/prisma.service.spec.ts
import { PrismaService } from '../src/prisma/prisma.service';

describe('PrismaService lifecycle', () => {
  it('onModuleInit / onModuleDestroy call $connect/$disconnect, enableShutdownHooks wires beforeExit via process.once', async () => {
    const svc = new PrismaService();

    const connectSpy = jest.spyOn(svc, '$connect').mockResolvedValue(undefined as any);
    const disconnectSpy = jest.spyOn(svc, '$disconnect').mockResolvedValue(undefined as any);

    const onceSpy = jest
      .spyOn(process, 'once')
      .mockImplementation((event: any, _listener: any) => {
        expect(event).toBe('beforeExit');
        return process as any;
      });

    const app = { close: jest.fn() } as any;

    await svc.onModuleInit();
    await svc.onModuleDestroy();
    await svc.enableShutdownHooks(app);

    expect(connectSpy).toHaveBeenCalled();
    expect(disconnectSpy).toHaveBeenCalled();
    expect(onceSpy).toHaveBeenCalledWith('beforeExit', expect.any(Function));
  });

  
});
