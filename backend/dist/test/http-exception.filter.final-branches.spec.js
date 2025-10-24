"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const http_exception_filter_1 = require("../src/common/filters/http-exception.filter");
describe('HttpExceptionFilter – final missing branches', () => {
    it('uses originalUrl + requestId field (not header)', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({
                    method: 'POST',
                    originalUrl: '/o',
                    headers: {},
                    requestId: 'RID2',
                }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch(new common_1.HttpException('err', 400), ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            status: 400,
            path: '/o',
            requestId: undefined,
            message: 'err',
        }));
    });
    it('uses code from body.code when body.error absent', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        const exc = new common_1.HttpException({ message: 'm', code: 'C123' }, 400);
        filter.catch(exc, ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            status: 400,
            message: 'm',
            code: 'C123',
        }));
    });
    it('joins array message and uses body.error as code', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'POST', url: '/validate', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        const exc = new common_1.HttpException({ message: ['m1', 'm2'], error: 'BadRequest' }, 400);
        filter.catch(exc, ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            status: 400,
            message: 'm1, m2',
            code: 'BadRequest',
        }));
    });
    it('handles HttpException with empty body object', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        const exc = new common_1.HttpException({}, 400);
        filter.catch(exc, ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            status: 400,
            message: expect.any(String),
            code: undefined,
        }));
    });
    it('handles non-HttpException with no requestId', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({
                    method: 'GET',
                    url: '/x',
                    headers: {},
                }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch(new Error('boom'), ctx);
        expect(statusMock).toHaveBeenCalledWith(500);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            status: 500,
            path: '/x',
            requestId: undefined,
            message: 'boom',
            code: 'INTERNAL_ERROR',
        }));
    });
    it('uses req.path when url and originalUrl absent', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({
                    method: 'GET',
                    path: '/from-path',
                    headers: {},
                }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch(new common_1.HttpException('test', 404), ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            path: '/from-path',
        }));
    });
    it('handles HttpException with details field', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'POST', url: '/x', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        const exc = new common_1.HttpException({ message: 'Validation failed', details: { field: 'email', reason: 'invalid' } }, 400);
        filter.catch(exc, ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            status: 400,
            message: 'Validation failed',
            details: { field: 'email', reason: 'invalid' },
        }));
    });
    it('handles non-HttpException with no message property', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch({ weird: 'object' }, ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            status: 500,
            message: 'Internal Server Error',
            code: 'INTERNAL_ERROR',
        }));
    });
    it('handles HttpException with string response (not object)', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        const exc = new common_1.HttpException('Simple error message', 403);
        filter.catch(exc, ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            status: 403,
            message: 'Simple error message',
            code: undefined,
        }));
    });
    it('handles request with no method property', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ url: '/x', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch(new common_1.HttpException('test', 400), ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
            status: 400,
            message: 'test',
        }));
    });
});
//# sourceMappingURL=http-exception.filter.final-branches.spec.js.map