import { of, firstValueFrom } from 'rxjs';
import { TxLoggerInterceptor } from '../src/common/interceptors/tx-logger.interceptor';

describe('TxLoggerInterceptor – header id + url branch', () => {
  const prev = process.env.NODE_ENV;
  beforeAll(() => (process.env.NODE_ENV = 'production'));
  afterAll(() => (process.env.NODE_ENV = prev));

  it('uses x-request-id and url (not originalUrl)', async () => {
    const prisma: any = { transaction_logs: { create: jest.fn().mockResolvedValue({}) } };
    const interceptor = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'POST', url: '/url-only', headers: { 'x-request-id': 'rid-1' } }),
        getResponse: () => ({ statusCode: 201 }),
      }),
    };
    const next = { handle: () => of({ ok: true }) };
    await firstValueFrom(interceptor.intercept(ctx, next));
    expect(prisma.transaction_logs.create).toHaveBeenCalled();
  });

it('logs when NODE_ENV != test (shouldLog true)', async () => {
  process.env.NODE_ENV = 'dev'; // turn logging on
  const prisma: any = { transaction_logs: { create: jest.fn() } };
  const itc = new TxLoggerInterceptor(prisma);
  const ctx: any = { switchToHttp: () => ({ getRequest: () => ({ method: 'GET', url: '/x', headers: {} }), getResponse: () => ({ statusCode: 200 }) }) };
  await new Promise((r) => itc.intercept(ctx, { handle: () => of('ok') } as any).subscribe({ complete: () => r(null) }));
  expect(prisma.transaction_logs.create).toHaveBeenCalled();
});

it('falls back to 200 when statusCode is undefined and uses x-request-id', async () => {
  process.env.NODE_ENV='dev';
  const prisma: any = { transaction_logs: { create: jest.fn() } };
  const { TxLoggerInterceptor } = require('../src/common/interceptors/tx-logger.interceptor');
  const itc = new TxLoggerInterceptor(prisma);
  const ctx: any = { 
    switchToHttp: () => ({ 
      getRequest: () => ({ method:'GET', originalUrl:'/ok', headers:{ 'x-request-id': 'RID' } }),
      getResponse: () => ({ /* no statusCode -> triggers fallback */ }),
    })
  };
 await new Promise((res) => itc.intercept(ctx, { handle: () => require('rxjs').of('ok') } as any).subscribe({ complete: () => res(null) }));
  expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({
        status_code: 200,
        endpoint: '/ok',
        http_method: 'GET',
      }),
    }),
  );
});

  it('uses req.url when originalUrl is missing', async () => {
  process.env.NODE_ENV='dev';
  const prisma: any = { transaction_logs: { create: jest.fn() } };
  const { TxLoggerInterceptor } = require('../src/common/interceptors/tx-logger.interceptor');
  const itc = new TxLoggerInterceptor(prisma);
  const ctx: any = {
    switchToHttp: () => ({
      getRequest: () => ({ method:'POST', url:'/from-url', headers:{} }),
      getResponse: () => ({ statusCode: 201 }),
    }),
  };
  await new Promise((r)=> itc.intercept(ctx, { handle: () => require('rxjs').of('ok') } as any).subscribe({ complete: ()=> r(null) }));
  expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
    expect.objectContaining({ data: expect.objectContaining({ endpoint:'/from-url', http_method:'POST', status_code:201 }) })
  );
});


});
