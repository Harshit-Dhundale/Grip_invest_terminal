// test/http-exception.filter.edges.spec.ts
import { HttpException } from '@nestjs/common';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const mkHost = (method = 'GET', url = '/x', reqId?: string) => {
  const status = jest.fn().mockReturnThis();
  const json = jest.fn();
  return {
    switchToHttp: () => ({
      getRequest: () => ({ method, url, headers: { 'x-request-id': reqId } }),
      getResponse: () => ({ status, json }),
    }),
  } as any;
};

describe('HttpExceptionFilter – edge responses', () => {
  it('joins array messages into a single string', () => {
    const host = mkHost('POST', '/x', 'req-1');
    const filt = new HttpExceptionFilter();
    const err = new HttpException({ message: ['one', 'two', 'three'] }, 400);

    filt.catch(err as any, host);

    const res = host.switchToHttp().getResponse();
    expect(res.status).toHaveBeenCalledWith(400);
    const body = (res.json as jest.Mock).mock.calls[0][0] as any;
    expect(body.path).toBe('/x');
    expect(typeof body.message).toBe('string');
    expect(body.message).toContain('one, two, three');
  });

  it('maps string message and custom code', () => {
    const host = mkHost('GET', '/x', undefined);
    const filt = new HttpExceptionFilter();
    const err = new HttpException({ message: 'plain', code: 'X' }, 400);

    filt.catch(err as any, host);

    const res = host.switchToHttp().getResponse();
    expect(res.status).toHaveBeenCalledWith(400);
    const body = (res.json as jest.Mock).mock.calls[0][0] as any;
    expect(body.code).toBe('X');
    expect(body.path).toBe('/x');
    expect(body.message.toLowerCase()).toContain('plain');
  });
  it('joins array messages and uses code from response', () => {
  const res: any = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const ctx: any = { switchToHttp: () => ({ getRequest: () => ({ method: 'GET', url: '/x', headers: {} }), getResponse: () => res }) };
  new HttpExceptionFilter().catch(new HttpException({ message: ['a','b'], code: 'C' }, 400), ctx);
  expect(res.status).toHaveBeenCalledWith(400);
  expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'a, b', code: 'C', path: '/x' }));
});

it('uses error field when code is missing', () => {
  const res: any = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const ctx: any = {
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
  
  // Silence logger even when NODE_ENV != 'test'
  const { Logger } = require('@nestjs/common');
  jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  
  const res: any = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const ctx: any = {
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
