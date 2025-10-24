"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const rxjs_1 = require("rxjs");
const common_1 = require("@nestjs/common");
const tx_logger_interceptor_1 = require("../src/common/interceptors/tx-logger.interceptor");
const noop = () => undefined;
jest.spyOn(common_1.Logger.prototype, 'error').mockImplementation(noop);
jest.spyOn(common_1.Logger.prototype, 'warn').mockImplementation(noop);
jest.spyOn(common_1.Logger.prototype, 'log').mockImplementation(noop);
function makeCtx(req, res) {
    return {
        switchToHttp: () => ({
            getRequest: () => req,
            getResponse: () => res,
        }),
    };
}
describe('TxLoggerInterceptor - error path', () => {
    it('persists a log record when handler throws', async () => {
        var _a;
        const prisma = {
            transaction_logs: { create: jest.fn().mockResolvedValue({}) },
        };
        const interceptor = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const req = { method: 'GET', url: '/oops', user: { id: 'u1', email: 'e@x' } };
        const res = { statusCode: 500 };
        const ctx = makeCtx(req, res);
        const handler = {
            handle: () => (0, rxjs_1.throwError)(() => new Error('boom')),
        };
        await expect(new Promise((resolve) => {
            interceptor.intercept(ctx, handler).subscribe({
                next: () => resolve(null),
                error: () => resolve(null),
                complete: () => resolve(null),
            });
        })).resolves.toBeNull();
        expect(prisma.transaction_logs.create).toHaveBeenCalled();
        const args = prisma.transaction_logs.create.mock.calls[0][0];
        expect(args.data).toMatchObject({
            endpoint: '/oops',
            http_method: 'GET',
            status_code: 500,
        });
        expect((_a = args.data.error_message) === null || _a === void 0 ? void 0 : _a.toLowerCase()).toContain('boom');
    });
    it('persists error_message in transaction log', async () => {
        const prisma = { transaction_logs: { create: jest.fn().mockResolvedValue({}) } };
        const interceptor = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'POST', url: '/api/fail', headers: {}, user: null }),
                getResponse: () => ({ statusCode: 500 }),
            }),
        };
        await new Promise((resolve) => {
            interceptor.intercept(ctx, { handle: () => (0, rxjs_1.throwError)(() => new Error('Server error')) }).subscribe({
                error: () => resolve(null),
                complete: () => resolve(null),
                next: () => resolve(null),
            });
        });
        expect(prisma.transaction_logs.create).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                endpoint: '/api/fail',
                http_method: 'POST',
                status_code: 500,
                error_message: 'Server error',
            }),
        }));
    });
});
//# sourceMappingURL=tx-logger.interceptor.error.spec.js.map