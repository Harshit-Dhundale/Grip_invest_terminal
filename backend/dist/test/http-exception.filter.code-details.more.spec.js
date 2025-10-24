"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const http_exception_filter_1 = require("../src/common/filters/http-exception.filter");
const mkHost = (method = 'GET', url = '/x', reqId) => {
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const req = { method, url, headers: { 'x-request-id': reqId } };
    return {
        switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }),
    };
};
describe('HttpExceptionFilter – code/details + 500', () => {
    it('injects custom code/details from exception response', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const host = mkHost('GET', '/x', 'id2');
        const ex = new common_1.HttpException({ message: 'm', code: 'X', details: { a: 1 } }, 400);
        filter.catch(ex, host);
        const res = host.switchToHttp().getResponse();
        expect(res.status).toHaveBeenCalledWith(400);
        const body = res.json.mock.calls[0][0];
        expect(body.code).toBe('X');
        expect(body.details).toEqual({ a: 1 });
        expect(body.path).toBe('/x');
    });
    it('maps unknown errors to 500', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const host = mkHost('GET', '/x');
        filter.catch(new Error('Boom'), host);
        const res = host.switchToHttp().getResponse();
        expect(res.status).toHaveBeenCalledWith(500);
        const body = res.json.mock.calls[0][0];
        expect(body.status).toBe(500);
        expect(String(body.message).toLowerCase()).toContain('boom');
    });
});
//# sourceMappingURL=http-exception.filter.code-details.more.spec.js.map