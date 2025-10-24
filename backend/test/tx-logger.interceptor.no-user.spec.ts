// test/tx-logger.interceptor.no-user.spec.ts
import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of } from 'rxjs';
import { TxLoggerInterceptor } from '../src/common/interceptors/tx-logger.interceptor';

function makeCtx(req: any, res: any): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => req,
      getResponse: () => res,
    }),
  } as any;
}

it('logs without user info and picks up non-200 status', async () => {
  const prisma: any = {
    transaction_logs: { create: jest.fn().mockResolvedValue({}) },
  };
  const interceptor = new TxLoggerInterceptor(prisma);
  const req = { method: 'POST', url: '/ok' } as any; // no user
  const res = { statusCode: 201 } as any;

  const ctx = makeCtx(req, res);
  const handler: CallHandler = { handle: () => of({ ok: true }) };

  await new Promise((resolve) => {
    interceptor.intercept(ctx, handler).subscribe({
      next: () => resolve(null),
      complete: () => resolve(null),
      error: () => resolve(null),
    });
  });

  expect(prisma.transaction_logs.create).toHaveBeenCalled();
  const data = prisma.transaction_logs.create.mock.calls[0][0].data;
  expect(data.endpoint).toBe('/ok');
  expect(data.http_method).toBe('POST');
  expect(data.status_code).toBe(201);
  // user_id/email may be undefined/null
});
