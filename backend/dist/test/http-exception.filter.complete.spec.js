"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const http_exception_filter_1 = require("../src/common/filters/http-exception.filter");
const common_1 = require("@nestjs/common");
describe('HttpExceptionFilter – complete branch coverage', () => {
    const OLD_ENV = process.env.NODE_ENV;
    afterAll(() => {
        process.env.NODE_ENV = OLD_ENV;
    });
    it('handles non-HttpException (plain Error) → 500', () => {
        const oldEnv = process.env.NODE_ENV;
        process.env.NODE_ENV = 'development';
        const { Logger } = require('@nestjs/common');
        jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/err', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch(new Error('Plain error'), ctx);
        expect(statusMock).toHaveBeenCalledWith(500);
        expect(jsonMock).toHaveBeenCalled();
        process.env.NODE_ENV = oldEnv;
    });
    it('handles HttpException with array message', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'POST', url: '/test', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        const exc = new common_1.HttpException({ message: ['err1', 'err2'] }, 400);
        filter.catch(exc, ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({ message: 'err1, err2' }));
    });
    it('handles HttpException with object body {message, code}', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        const exc = new common_1.HttpException({ message: 'msg', code: 'ERR_CODE' }, 400);
        filter.catch(exc, ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({ code: 'ERR_CODE' }));
    });
    it('handles HttpException with object body {message, error}', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        const exc = new common_1.HttpException({ message: 'msg', error: 'ERR_TYPE' }, 400);
        filter.catch(exc, ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({ code: 'ERR_TYPE' }));
    });
    it('handles request with originalUrl instead of url', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', originalUrl: '/original', headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch(new common_1.HttpException('test', 400), ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({ path: '/original' }));
    });
    it('handles request with x-request-id header', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: { 'x-request-id': 'rid-123' } }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch(new common_1.HttpException('test', 400), ctx);
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({ requestId: 'rid-123' }));
    });
    it('handles request without method/url (all undefined)', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ headers: {} }),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch(new common_1.HttpException('test', 400), ctx);
        expect(jsonMock).toHaveBeenCalled();
    });
    it('handles request with no method/url/headers (all undefined)', () => {
        const filter = new http_exception_filter_1.HttpExceptionFilter();
        const statusMock = jest.fn().mockReturnThis();
        const jsonMock = jest.fn();
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({}),
                getResponse: () => ({ status: statusMock, json: jsonMock }),
            }),
        };
        filter.catch(new common_1.HttpException('test', 400), ctx);
        expect(jsonMock).toHaveBeenCalled();
    });
    it('handles HttpException with empty object body', () => {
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
        expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({ status: 400 }));
    });
});
//# sourceMappingURL=http-exception.filter.complete.spec.js.map