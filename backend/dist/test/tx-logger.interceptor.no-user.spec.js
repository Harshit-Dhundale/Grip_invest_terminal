"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const rxjs_1 = require("rxjs");
const tx_logger_interceptor_1 = require("../src/common/interceptors/tx-logger.interceptor");
function makeCtx(req, res) {
    return {
        switchToHttp: () => ({
            getRequest: () => req,
            getResponse: () => res,
        }),
    };
}
it('logs without user info and picks up non-200 status', async () => {
    const prisma = {
        transaction_logs: { create: jest.fn().mockResolvedValue({}) },
    };
    const interceptor = new tx_logger_interceptor_1.TxLoggerInterceptor(prisma);
    const req = { method: 'POST', url: '/ok' };
    const res = { statusCode: 201 };
    const ctx = makeCtx(req, res);
    const handler = { handle: () => (0, rxjs_1.of)({ ok: true }) };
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
});
//# sourceMappingURL=tx-logger.interceptor.no-user.spec.js.map