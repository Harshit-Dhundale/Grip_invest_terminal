// test/tx-logger.interceptor.final-branches.spec.ts
import { of } from 'rxjs';
import { TxLoggerInterceptor } from '../src/common/interceptors/tx-logger.interceptor';

describe('TxLoggerInterceptor – final missing branches', () => {
  let OLD_ENV: NodeJS.ProcessEnv;

  beforeEach(() => {
    OLD_ENV = process.env;
    process.env = { ...OLD_ENV };
  });

  afterEach(() => {
    process.env = OLD_ENV;
  });

  it('success with no prisma (short-circuit persistence)', async () => {
    process.env.NODE_ENV = 'dev'; // enable shouldLog
    const ic = new TxLoggerInterceptor(undefined as any); // no prisma
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ url: '/ok' }), // only url, no originalUrl
        getResponse: () => ({}), // no statusCode
      }),
    };

    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({
        complete: () => resolve(null),
      });
    });

    // Should complete successfully without calling any prisma method
    expect(true).toBe(true); // no crash = success
    process.env.NODE_ENV = OLD_ENV.NODE_ENV;
  });

  it('success with req.requestId (no header) and statusCode fallback', async () => {
    const prisma: any = { transaction_logs: { create: jest.fn() } };
    const ic = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'GET',
          url: '/ok',
          requestId: 'RID2', // requestId on req object, not in headers
          headers: {}, // empty headers, no x-request-id
        }),
        getResponse: () => ({}), // no statusCode, should default to 200
      }),
    };

    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({
        complete: () => resolve(null),
      });
    });

    expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          endpoint: '/ok',
          http_method: 'GET',
          status_code: 200, // fallback
          error_message: null,
        }),
      }),
    );
  });
});
