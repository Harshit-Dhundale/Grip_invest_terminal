import { HttpException, ArgumentsHost } from '@nestjs/common';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

const mkHost = (method='GET', url='/x', reqId?: string) => {
  const res: any = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const req: any = { method, url, headers: { 'x-request-id': reqId } };
  return {
    switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }),
  } as unknown as ArgumentsHost;
};

describe('HttpExceptionFilter – code/details + 500', () => {
  it('injects custom code/details from exception response', () => {
    const filter = new HttpExceptionFilter();
    const host = mkHost('GET', '/x', 'id2');
    const ex = new HttpException({ message: 'm', code: 'X', details: { a: 1 } }, 400);
    filter.catch(ex, host);
    const res: any = (host as any).switchToHttp().getResponse();
    expect(res.status).toHaveBeenCalledWith(400);
    const body = res.json.mock.calls[0][0];
    expect(body.code).toBe('X');
    expect(body.details).toEqual({ a: 1 });
    expect(body.path).toBe('/x');
  });

  it('maps unknown errors to 500', () => {
    const filter = new HttpExceptionFilter();
    const host = mkHost('GET', '/x');
    filter.catch(new Error('Boom') as any, host);
    const res: any = (host as any).switchToHttp().getResponse();
    expect(res.status).toHaveBeenCalledWith(500);
    const body = res.json.mock.calls[0][0];
    expect(body.status).toBe(500);
    expect(String(body.message).toLowerCase()).toContain('boom');
  });
});
