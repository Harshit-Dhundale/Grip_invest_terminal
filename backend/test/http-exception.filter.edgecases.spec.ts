// test/http-exception.filter.edgecases.spec.ts
import { HttpException, HttpStatus, ArgumentsHost } from '@nestjs/common';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const mkHost = (method = 'POST', url = '/arr', reqId = 'id1'): ArgumentsHost => {
  const status = jest.fn().mockReturnThis();
  const json = jest.fn();
  return {
    switchToHttp: () => ({
      getRequest: () => ({ method, url, headers: { 'x-request-id': reqId } }),
      getResponse: () => ({ status, json }),
    }),
  } as any;
};

describe('HttpExceptionFilter edges', () => {
  it('array messages are joined', () => {
    const filter = new HttpExceptionFilter();
    const host = mkHost('POST', '/arr', 'req-1');
    filter.catch(new HttpException({ message: ['a', 'b'] }, HttpStatus.UNPROCESSABLE_ENTITY), host);

    const res: any = host.switchToHttp().getResponse();
    expect(res.status).toHaveBeenCalledWith(HttpStatus.UNPROCESSABLE_ENTITY);
    const body = (res.json as jest.Mock).mock.calls[0][0];
    expect(body.path).toBe('/arr');
    expect(body.message).toBe('a, b');
  });

  it('object response: string message and custom code preserved', () => {
    const filter = new HttpExceptionFilter();
    const host = mkHost('GET', '/x', 'req-2');
    filter.catch(new HttpException({ message: 'plain', code: 'X' } as any, 400), host);

    const res: any = host.switchToHttp().getResponse();
    expect(res.status).toHaveBeenCalledWith(400);
    const body = (res.json as jest.Mock).mock.calls[0][0];
    expect(body.message).toBe('plain');
    expect(body.code).toBe('X');
    expect(body.path).toBe('/x');
  });

  it('getResponse() returns a string (non-object) → message is used verbatim', () => {
    const filter = new HttpExceptionFilter();
    const host = mkHost('GET', '/str', 'req-3');
    const ex = new HttpException('just-a-string', 400);

    filter.catch(ex, host);

    const res: any = host.switchToHttp().getResponse();
    expect(res.status).toHaveBeenCalledWith(400);
    const body = (res.json as jest.Mock).mock.calls[0][0];
    expect(body.message).toBe('just-a-string');
    expect(body.path).toBe('/str');
    // `code` may be undefined for string responses depending on filter implementation.
    // If your filter sets a default, assert it here instead.
    // expect(body.code).toBeDefined();
  });
  it('maps non-HttpException errors to 500 with INTERNAL_ERROR code', () => {
  const res: any = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const ctx: any = { switchToHttp: () => ({ getRequest: () => ({ method: 'GET', url: '/x', headers: {} }), getResponse: () => res }) };
  new HttpExceptionFilter().catch(new Error('boom') as any, ctx);
  expect(res.status).toHaveBeenCalledWith(500);
  expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ code: 'INTERNAL_ERROR' }));
});


});
