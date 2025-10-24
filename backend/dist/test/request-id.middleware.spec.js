"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const request_id_middleware_1 = require("../src/common/middleware/request-id.middleware");
describe('RequestIdMiddleware', () => {
    it('sets X-Request-Id if missing', () => {
        const mw = new request_id_middleware_1.RequestIdMiddleware();
        const req = { headers: {} };
        const res = { setHeader: jest.fn() };
        const next = jest.fn();
        mw.use(req, res, next);
        expect(res.setHeader).toHaveBeenCalledWith('X-Request-Id', expect.any(String));
        expect(next).toHaveBeenCalled();
    });
    it('preserves existing X-Request-Id', () => {
        const mw = new request_id_middleware_1.RequestIdMiddleware();
        const req = { headers: { 'x-request-id': 'abc' } };
        const res = { setHeader: jest.fn() };
        const next = jest.fn();
        mw.use(req, res, next);
        expect(res.setHeader).toHaveBeenCalledWith('X-Request-Id', 'abc');
        expect(next).toHaveBeenCalled();
    });
});
//# sourceMappingURL=request-id.middleware.spec.js.map