"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const http_exception_filter_1 = require("../src/common/filters/http-exception.filter");
const mkHost = (method = 'GET', url = '/x', reqId) => {
    const status = jest.fn().mockReturnThis();
    const json = jest.fn();
    return {
        switchToHttp: () => ({
            getRequest: () => ({ method, url, headers: { 'x-request-id': reqId } }),
            getResponse: () => ({ status, json }),
        }),
    };
};
describe('HttpExceptionFilter – edge responses', () => {
    it('joins array messages into a single string', () => {
        const host = mkHost('POST', '/x', 'req-1');
        const filt = new http_exception_filter_1.HttpExceptionFilter();
        const err = new common_1.HttpException({ message: ['one', 'two', 'three'] }, 400);
        filt.catch(err, host);
        const res = host.switchToHttp().getResponse();
        expect(res.status).toHaveBeenCalledWith(400);
        const body = res.json.mock.calls[0][0];
        expect(body.path).toBe('/x');
        expect(typeof body.message).toBe('string');
        expect(body.message).toContain('one, two, three');
    });
    it('maps string message and custom code', () => {
        const host = mkHost('GET', '/x', undefined);
        const filt = new http_exception_filter_1.HttpExceptionFilter();
        const err = new common_1.HttpException({ message: 'plain', code: 'X' }, 400);
        filt.catch(err, host);
        const res = host.switchToHttp().getResponse();
        expect(res.status).toHaveBeenCalledWith(400);
        const body = res.json.mock.calls[0][0];
        expect(body.code).toBe('X');
        expect(body.path).toBe('/x');
        expect(body.message.toLowerCase()).toContain('plain');
    });
    it('joins array messages and uses code from response', () => {
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const ctx = { switchToHttp: () => ({ getRequest: () => ({ method: 'GET', url: '/x', headers: {} }), getResponse: () => res }) };
        new http_exception_filter_1.HttpExceptionFilter().catch(new common_1.HttpException({ message: ['a', 'b'], code: 'C' }, 400), ctx);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'a, b', code: 'C', path: '/x' }));
    });
    it('uses error field when code is missing', () => {
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => res,
            }),
        };
        const { HttpException } = require('@nestjs/common');
        const { HttpExceptionFilter } = require('../src/common/filters/http-exception.filter');
        new HttpExceptionFilter().catch(new HttpException({ message: 'm', error: 'E' }, 400), ctx);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ code: 'E' }));
    });
    it('logs when NODE_ENV != test and still responds', () => {
        const oldEnv = process.env.NODE_ENV;
        process.env.NODE_ENV = 'dev';
        const { Logger } = require('@nestjs/common');
        jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const ctx = {
            switchToHttp: () => ({
                getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
                getResponse: () => res,
            }),
        };
        const { HttpException } = require('@nestjs/common');
        const { HttpExceptionFilter } = require('../src/common/filters/http-exception.filter');
        new HttpExceptionFilter().catch(new HttpException('err', 400), ctx);
        expect(res.status).toHaveBeenCalledWith(400);
        process.env.NODE_ENV = oldEnv;
    });
});
//# sourceMappingURL=http-exception.filter.edges.spec.js.map