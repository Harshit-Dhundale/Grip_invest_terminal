import { ExecutionContext, CallHandler } from '@nestjs/common';
import { firstValueFrom, throwError } from 'rxjs';
import { TxLoggerInterceptor } from '../src/common/interceptors/tx-logger.interceptor';

describe('TxLoggerInterceptor – error branch', () => {
  it('rethrows when handler errors (hitting error logging path)', async () => {
    const interceptor = new TxLoggerInterceptor();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/err', headers: {} }),
        getResponse: () => ({ statusCode: 500 }),
      }),
    } as ExecutionContext;

    const next: CallHandler = { handle: () => throwError(() => new Error('fail')) };
    await expect(firstValueFrom(interceptor.intercept(ctx, next))).rejects.toThrow('fail');
  });
});
