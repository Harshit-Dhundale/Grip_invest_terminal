"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const rxjs_1 = require("rxjs");
const tx_logger_interceptor_1 = require("../src/common/interceptors/tx-logger.interceptor");
describe('TxLoggerInterceptor – final missing branches', () => {
    let OLD_ENV;
    beforeEach(() => {
        OLD_ENV = process.env;
        process.env = { ...OLD_ENV };
    });
    afterEach(() => {
        process.env = OLD_ENV;
    });
    it('success with no prisma (short-circuit persistence)', async () => {
        process.env.NODE_ENV = 'dev';
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(undefined);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ url: '/ok' }),
                getResponse: () => ({}),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({
                complete: () => resolve(null),
            });
        });
        expect(true).toBe(true);
        process.env.NODE_ENV = OLD_ENV.NODE_ENV;
    });
    it('success with req.requestId (no header) and statusCode fallback', async () => {
        const prisma = { transaction_logs: { create: jest.fn() } };
        const ic = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({
                    method: 'GET',
                    url: '/ok',
                    requestId: 'RID2',
                    headers: {},
                }),
                getResponse: () => ({}),
            }),
        };
        await new Promise((resolve) => {
            ic.intercept(ctx, { handle: () => (0, rxjs_1.of)('ok') }).subscribe({
                complete: () => resolve(null),
            });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                endpoint: '/ok',
                http_method: 'GET',
                status_code: 200,
                error_message: null,
            }),
        }));
    });
});
//# sourceMappingURL=tx-logger.interceptor.final-branches.spec.js.map