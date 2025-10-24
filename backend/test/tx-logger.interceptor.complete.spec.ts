// Complete coverage for tx-logger.interceptor.ts
import { TxLoggerInterceptor } from '../src/common/interceptors/tx-logger.interceptor';
import { of, throwError } from 'rxjs';

describe('TxLoggerInterceptor – complete branch coverage', () => {
  const OLD_ENV = process.env.NODE_ENV;
  
  beforeEach(() => {
    process.env.NODE_ENV = 'development';
  });
  
  afterAll(() => {
    process.env.NODE_ENV = OLD_ENV;
  });

  it('uses originalUrl when present', async () => {
    const prisma: any = { transaction_logs: { create: jest.fn() } };
    const ic = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', originalUrl: '/orig', headers: {}, user: null }),
        getResponse: () => ({ statusCode: 200 }),
      }),
    };
    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({ complete: () => resolve(null) });
    });
    expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ endpoint: '/orig' }) }),
    );
  });

  it('uses url when originalUrl absent', async () => {
    const prisma: any = { transaction_logs: { create: jest.fn() } };
    const ic = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'POST', url: '/path', headers: {}, user: null }),
        getResponse: () => ({ statusCode: 201 }),
      }),
    };
    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({ complete: () => resolve(null) });
    });
    expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ endpoint: '/path' }) }),
    );
  });

  it('defaults statusCode to 200 when undefined', async () => {
    const prisma: any = { transaction_logs: { create: jest.fn() } };
    const ic = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {}, user: null }),
        getResponse: () => ({}),
      }),
    };
    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({ complete: () => resolve(null) });
    });
    expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status_code: 200 }) }),
    );
  });

  it('skips persistence when prisma is undefined', async () => {
    const ic = new TxLoggerInterceptor(undefined as any);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {}, user: null }),
        getResponse: () => ({ statusCode: 200 }),
      }),
    };
    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({ complete: () => resolve(null) });
    });
    // No error thrown
  });

  it('handles request with user (persists user_id and user_email)', async () => {
    const prisma: any = { transaction_logs: { create: jest.fn() } };
    const ic = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {}, user: { id: 'u123', email: 'user@test.com' } }),
        getResponse: () => ({ statusCode: 200 }),
      }),
    };
    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({ complete: () => resolve(null) });
    });
    expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ user_id: 'u123', user_email: 'user@test.com' }) }),
    );
  });

  it('handles request with user.sub instead of user.id', async () => {
    const prisma: any = { transaction_logs: { create: jest.fn() } };
    const ic = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {}, user: { sub: 'sub123' } }),
        getResponse: () => ({ statusCode: 200 }),
      }),
    };
    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({ complete: () => resolve(null) });
    });
    expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ user_id: 'sub123' }) }),
    );
  });

  it('handles response with undefined statusCode (defaults to 200)', async () => {
    const prisma: any = { transaction_logs: { create: jest.fn() } };
    const ic = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
        getResponse: () => ({}), // no statusCode property
      }),
    };
    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({ complete: () => resolve(null) });
    });
    expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status_code: 200 }) }),
    );
  });

  it('swallows prisma.create errors gracefully', async () => {
    const prisma: any = {
      transaction_logs: {
        create: jest.fn().mockImplementation(() => {
          throw new Error('DB connection failed');
        }),
      },
    };
    const ic = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
        getResponse: () => ({ statusCode: 200 }),
      }),
    };
    // Should not throw despite prisma error
    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => of('ok') } as any).subscribe({ complete: () => resolve(null) });
    });
    expect(prisma.transaction_logs.create).toHaveBeenCalled();
  });

  it('handles error path and persists error_message', async () => {
    const prisma: any = { transaction_logs: { create: jest.fn() } };
    const ic = new TxLoggerInterceptor(prisma);
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/err', headers: {}, user: null }),
        getResponse: () => ({ statusCode: 500 }),
      }),
    };
    await new Promise((resolve) => {
      ic.intercept(ctx, { handle: () => throwError(() => new Error('Crash')) } as any).subscribe({
        error: () => resolve(null),
      });
    });
    expect(prisma.transaction_logs.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ error_message: 'Crash' }) }),
    );
  });
});
