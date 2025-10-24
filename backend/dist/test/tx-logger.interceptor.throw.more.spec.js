"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const rxjs_1 = require("rxjs");
const tx_logger_interceptor_1 = require("../src/common/interceptors/tx-logger.interceptor");
describe('TxLoggerInterceptor – error branch', () => {
    it('rethrows when handler errors (hitting error logging path)', async () => {
        const interceptor = new tx_logger_interceptor_1.TxLoggerInterceptor();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/err', headers: {} }),
                getResponse: () => ({ statusCode: 500 }),
            }),
        };
        const next = { handle: () => (0, rxjs_1.throwError)(() => new Error('fail')) };
        await expect((0, rxjs_1.firstValueFrom)(interceptor.intercept(ctx, next))).rejects.toThrow('fail');
    });
});
//# sourceMappingURL=tx-logger.interceptor.throw.more.spec.js.map