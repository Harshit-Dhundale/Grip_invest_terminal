"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tx_logger_interceptor_1 = require("../src/common/interceptors/tx-logger.interceptor");
const rxjs_1 = require("rxjs");
describe('TxLoggerInterceptor – complete branch coverage', () => {
    const OLD_ENV = process.env.NODE_ENV;
    beforeEach(() => {
        process.env.NODE_ENV = 'development';
    });
    afterAll(() => {
        process.env.NODE_ENV = OLD_ENV;
    });
    it('uses originalUrl when present', async () => {
        const prisma = { transaction_logs: { create: jest.fn() } };
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', originalUrl: '/orig', headers: {}, user: null }),
                getResponse: () => ({ statusCode: 200 }),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({ complete: () => resolve(null) });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ endpoint: '/orig' }) }));
    });
    it('uses url when originalUrl absent', async () => {
        const prisma = { transaction_logs: { create: jest.fn() } };
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'POST', url: '/path', headers: {}, user: null }),
                getResponse: () => ({ statusCode: 201 }),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({ complete: () => resolve(null) });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ endpoint: '/path' }) }));
    });
    it('defaults statusCode to 200 when undefined', async () => {
        const prisma = { transaction_logs: { create: jest.fn() } };
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {}, user: null }),
                getResponse: () => ({}),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({ complete: () => resolve(null) });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status_code: 200 }) }));
    });
    it('skips persistence when prisma is undefined', async () => {
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(undefined);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {}, user: null }),
                getResponse: () => ({ statusCode: 200 }),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({ complete: () => resolve(null) });
        });
    });
    it('handles request with user (persists user_id and user_email)', async () => {
        const prisma = { transaction_logs: { create: jest.fn() } };
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {}, user: { id: 'u123', email: 'user@test.com' } }),
                getResponse: () => ({ statusCode: 200 }),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({ complete: () => resolve(null) });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ user_id: 'u123', user_email: 'user@test.com' }) }));
    });
    it('handles request with user.sub instead of user.id', async () => {
        const prisma = { transaction_logs: { create: jest.fn() } };
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {}, user: { sub: 'sub123' } }),
                getResponse: () => ({ statusCode: 200 }),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({ complete: () => resolve(null) });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ user_id: 'sub123' }) }));
    });
    it('handles response with undefined statusCode (defaults to 200)', async () => {
        const prisma = { transaction_logs: { create: jest.fn() } };
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => ({}),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({ complete: () => resolve(null) });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status_code: 200 }) }));
    });
    it('swallows prisma.create errors gracefully', async () => {
        const prisma = {
            transaction_logs: {
                create: jest.fn().mockImplementation(() => {
                    throw new Error('DB connection failed');
                }),
            },
        };
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => ({ statusCode: 200 }),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({ complete: () => resolve(null) });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalled();
    });
    it('handles error path and persists error_message', async () => {
        const prisma = { transaction_logs: { create: jest.fn() } };
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/err', headers: {}, user: null }),
                getResponse: () => ({ statusCode: 500 }),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.throwError)(() => new Error('Crash')) }).subscribe({
                error: () => resolve(null),
            });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ error_message: 'Crash' }) }));
    });
});
//# sourceMappingURL=tx-logger.interceptor.complete.spec.js.map