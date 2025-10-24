// test/tx-logger.interceptor.spec.ts
import { TxLoggerInterceptor } from '../src/common/interceptors/tx-logger.interceptor';
import { of, throwError } from 'rxjs';

describe('TxLoggerInterceptor', () => {
  const prisma: any = { transaction_logs: { create: jest.fn() } };
  const interceptor = new TxLoggerInterceptor(prisma as any);
  const ctx: any = {
    switchToHttp: () => ({
      getRequest: () => ({ method: 'GET', originalUrl: '/x', user: { sub: 'u1', email: 'a@b.com' } }),
      getResponse: () => ({ statusCode: 200 }),
    }),
  };

  it('logs success', (done) => {
    const next: any = { handle: () => of('ok') };
    interceptor.intercept(ctx, next).subscribe({
      complete: () => {
        expect(prisma.transaction_logs.create).toHaveBeenCalled();
        done();
      }
    });
  });

  it('logs error', (done) => {
    const next: any = { handle: () => throwError(() => ({ status: 400, message: 'bad' })) };
    interceptor.intercept(ctx, next).subscribe({ error: () => {
      expect(prisma.transaction_logs.create).toHaveBeenCalled();
      done();
    }});
  });
  it('does not crash when prisma is undefined (persist short-circuits)', (done) => {
  const itc = new TxLoggerInterceptor(); // no prisma injected
  const ctx: any = { switchToHttp: () => ({ getRequest: () => ({ method: 'GET', url: '/x', headers: {} }), getResponse: () => ({ statusCode: 200 }) }) };
  itc.intercept(ctx, { handle: () => of('ok') } as any).subscribe({
    next: () => {},
    complete: () => done(),
    error: done,
  });
});

});
