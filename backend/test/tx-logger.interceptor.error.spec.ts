// test/tx-logger.interceptor.error.spec.ts
import { of, throwError } from 'rxjs';
import { CallHandler, ExecutionContext, Logger } from '@nestjs/common';
import { TxLoggerInterceptor } from '../src/common/interceptors/tx-logger.interceptor';

// Defensive: silence Logger instance methods (safety net if global setup loads late)
const noop = () => undefined;
jest.spyOn(Logger.prototype as any, 'error').mockImplementation(noop);
jest.spyOn(Logger.prototype as any, 'warn').mockImplementation(noop);
jest.spyOn(Logger.prototype as any, 'log').mockImplementation(noop);

function makeCtx(req: any, res: any): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => req,
      getResponse: () => res,
    }),
  } as any;
}

describe('TxLoggerInterceptor - error path', () => {
  it('persists a log record when handler throws', async () => {
    const prisma: any = {
      transaction_logs: { create: jest.fn().mockResolvedValue({}) },
    };

    const interceptor = new TxLoggerInterceptor(prisma);
    const req = { method: 'GET', url: '/oops', user: { id: 'u1', email: 'e@x' } } as any;
    const res = { statusCode: 500 } as any;
    const ctx = makeCtx(req, res);

    const handler: CallHandler = {
      handle: () => throwError(() => new Error('boom')),
    };

    // subscribe and swallow the error to complete the observable
    await expect(
      new Promise((resolve) => {
        interceptor.intercept(ctx, handler).subscribe({
          next: () => resolve(null),
          error: () => resolve(null),
          complete: () => resolve(null),
        });
      }),
    ).resolves.toBeNull();

    expect(prisma.transaction_logs.create).toHaveBeenCalled();
    const args = prisma.transaction_logs.create.mock.calls[0][0];
    expect(args.data).toMatchObject({
      endpoint: '/oops',
      http_method: 'GET',
      status_code: 500,
    });
    expect(args.data.error_message?.toLowerCase()).toContain('boom');
  });
  it('persists error_message in transaction log', async () => {
  const prisma: any = { transaction_logs: { create: jest.fn().mockResolvedValue({}) } };
  const interceptor = new TxLoggerInterceptor(prisma);
  const ctx: any = {
    switchToHttp: () => ({
      getRequest: () => ({ method: 'POST', url: '/api/fail', headers: {}, user: null }),
      getResponse: () => ({ statusCode: 500 }),
    }),
  };
  
  await new Promise((resolve) => {
    interceptor.intercept(ctx, { handle: () => throwError(() => new Error('Server error')) } as any).subscribe({
      error: () => resolve(null),
      complete: () => resolve(null),
      next: () => resolve(null),
    });
  });
  
  expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        endpoint: '/api/fail',
        http_method: 'POST',
        status_code: 500,
        error_message: 'Server error',
      }),
    }),
  );
});

});
