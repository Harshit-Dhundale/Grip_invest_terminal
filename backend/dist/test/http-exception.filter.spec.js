"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const http_exception_filter_1 = require("../src/common/filters/http-exception.filter");
function makeHost(req, res) {
    return {
        switchToHttp: () => ({
            getRequest: () => req,
            getResponse: () => res,
        }),
    };
}
describe('HttpExceptionFilter', () => {
    it('formats HttpException to consistent JSON (uses "status")', () => {
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const res = { status: statusMock, json: jsonMock };
        const req = { method: 'GET', url: '/x', headers: {} };
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const host = makeHost(req, res);
        filter.catch(new common_1.HttpException('Nope', common_1.HttpStatus.BAD_REQUEST), host);
        expect(statusMock).toHaveBeenCalledWith(400);
        const payload = jsonMock.mock.calls[0][0];
        expect(payload).toHaveProperty('status', 400);
        expect(payload).toHaveProperty('message', 'Nope');
        expect(payload).toHaveProperty('timestamp');
        expect(payload).toHaveProperty('path', '/x');
        expect(payload).toHaveProperty('code');
    });
    it('handles generic Error (maps to 500)', () => {
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const res = { status: statusMock, json: jsonMock };
        const req = { method: 'GET', url: '/x', headers: {} };
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const host = makeHost(req, res);
        filter.catch(new Error('Boom'), host);
        expect(statusMock).toHaveBeenCalledWith(500);
        const payload = jsonMock.mock.calls[0][0];
        expect(payload).toHaveProperty('status', 500);
        expect(String(payload.message).toLowerCase()).toContain('boom');
        expect(payload).toHaveProperty('code', 'INTERNAL_ERROR');
        expect(payload).toHaveProperty('path', '/x');
    });
});
//# sourceMappingURL=http-exception.filter.spec.js.map