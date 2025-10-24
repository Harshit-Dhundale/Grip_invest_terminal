// test/prisma.service.hook.exec.spec.ts
import { PrismaService } from '../src/prisma/prisma.service';

let originalOnce: any;

beforeEach(() => {
  originalOnce = process.once;
});

afterEach(() => {
  process.once = originalOnce;
});

describe('PrismaService – process hook executes', () => {
  it('stores handler and can be invoked', async () => {
    let stored: any;

    // Intercept process.once to capture beforeExit callback
    process.once = jest.fn((event: string, cb: any) => {
      if (event === 'beforeExit') stored = cb;
      return process as any;
    }) as any;

    const app = { close: jest.fn() } as any;
    const svc = new PrismaService();

    await svc.enableShutdownHooks(app);

    expect(typeof stored).toBe('function'); // robust
    await stored(0); // simulate exit code
    expect(app.close).toHaveBeenCalled();
  });
});
