// test/http-exception.filter.spec.ts
import { HttpException, HttpStatus } from '@nestjs/common';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

function makeHost(req: any, res: any): any {
  return {
    switchToHttp: () => ({
      getRequest: () => req,
      getResponse: () => res,
    }),
  } as any;
}

describe('HttpExceptionFilter', () => {
  it('formats HttpException to consistent JSON (uses "status")', () => {
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const res = { status: statusMock, json: jsonMock } as any;
    const req = { method: 'GET', url: '/x', headers: {} } as any;

    const filter = new HttpExceptionFilter();
    const host = makeHost(req, res);

    filter.catch(new HttpException('Nope', HttpStatus.BAD_REQUEST), host);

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
    const res = { status: statusMock, json: jsonMock } as any;
    const req = { method: 'GET', url: '/x', headers: {} } as any;

    const filter = new HttpExceptionFilter();
    const host = makeHost(req, res);

    filter.catch(new Error('Boom'), host);

    expect(statusMock).toHaveBeenCalledWith(500);
    const payload = jsonMock.mock.calls[0][0]; // self-contained, no cross-test coupling
    expect(payload).toHaveProperty('status', 500);
    expect(String(payload.message).toLowerCase()).toContain('boom');
    expect(payload).toHaveProperty('code', 'INTERNAL_ERROR');
    expect(payload).toHaveProperty('path', '/x');
  });
});
