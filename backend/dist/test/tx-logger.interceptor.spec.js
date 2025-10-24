"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tx_logger_interceptor_1 = require("../src/common/interceptors/tx-logger.interceptor");
const rxjs_1 = require("rxjs");
describe('TxLoggerInterceptor', () => {
    const prisma = { transaction_logs: { create: jest.fn() } };
    const interceptor = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
    const ctx = {
        switchToHttp: () => ({
            getRequest: () => ({ method: 'GET', originalUrl: '/x', user: { sub: 'u1', email: 'a@b.com' } }),
            getResponse: () => ({ statusCode: 200 }),
        }),
    };
    it('logs success', (done) => {
        const next = { handle: () => (0, rxjs_1.of)('ok') };
        interceptor.intercept(ctx, next).subscribe({
            complete: () => {
                expect(prisma.transaction_logs.create).toHaveBeenCalled();
                done();
            }
        });
    });
    it('logs error', (done) => {
        const next = { handle: () => (0, rxjs_1.throwError)(() => ({ status: 400, message: 'bad' })) };
        interceptor.intercept(ctx, next).subscribe({ error: () => {
                expect(prisma.transaction_logs.create).toHaveBeenCalled();
                done();
            } });
    });
    it('does not crash when prisma is undefined (persist short-circuits)', (done) => {
        const itc = new tx_logger_interceptor_1.TxLoggerInterceptor();
        const ctx = { switchToHttp: () => ({ getRequest: () => ({ method: 'GET', url: '/x', headers: {} }), getResponse: () => ({ statusCode: 200 }) }) };
        itc.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({
            next: () => { },
            complete: () => done(),
            error: done,
        });
    });
});
//# sourceMappingURL=tx-logger.interceptor.spec.js.map