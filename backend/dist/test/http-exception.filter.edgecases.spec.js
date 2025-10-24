"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const http_exception_filter_1 = require("../src/common/filters/http-exception.filter");
const mkHost = (method = 'POST', url = '/arr', reqId = 'id1') => {
    const status = jest.fn().mockReturnThis();
    const json = jest.fn();
    return {
        switchToHttp: () => ({
            getRequest: () => ({ method, url, headers: { 'x-request-id': reqId } }),
            getResponse: () => ({ status, json }),
        }),
    };
};
describe('HttpExceptionFilter edges', () => {
    it('array messages are joined', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const host = mkHost('POST', '/arr', 'req-1');
        filter.catch(new common_1.HttpException({ message: ['a', 'b'] }, common_1.HttpStatus.UNPROCESSABLE_ENTITY), host);
        const res = host.switchToHttp().getResponse();
        expect(res.status).toHaveBeenCalledWith(common_1.HttpStatus.UNPROCESSABLE_ENTITY);
        const body = res.json.mock.calls[0][0];
        expect(body.path).toBe('/arr');
        expect(body.message).toBe('a, b');
    });
    it('object response: string message and custom code preserved', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const host = mkHost('GET', '/x', 'req-2');
        filter.catch(new common_1.HttpException({ message: 'plain', code: 'X' }, 400), host);
        const res = host.switchToHttp().getResponse();
        expect(res.status).toHaveBeenCalledWith(400);
        const body = res.json.mock.calls[0][0];
        expect(body.message).toBe('plain');
        expect(body.code).toBe('X');
        expect(body.path).toBe('/x');
    });
    it('getResponse() returns a string (non-object) → message is used verbatim', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const host = mkHost('GET', '/str', 'req-3');
        const ex = new common_1.HttpException('just-a-string', 400);
        filter.catch(ex, host);
        const res = host.switchToHttp().getResponse();
        expect(res.status).toHaveBeenCalledWith(400);
        const body = res.json.mock.calls[0][0];
        expect(body.message).toBe('just-a-string');
        expect(body.path).toBe('/str');
    });
    it('maps non-HttpException errors to 500 with INTERNAL_ERROR code', () => {
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const ctx = { switchToHttp: () => ({ getRequest: () => ({ method: 'GET', url: '/x', headers: {} }), getResponse: () => res }) };
        new http_exception_filter_1.HttpExceptionFilter().catch(new Error('boom'), ctx);
        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ code: 'INTERNAL_ERROR' }));
    });
});
//# sourceMappingURL=http-exception.filter.edgecases.spec.js.map