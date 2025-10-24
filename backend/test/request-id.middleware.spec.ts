import { RequestIdMiddleware } from '../src/common/middleware/request-id.middleware';

describe('RequestIdMiddleware', () => {
  it('sets X-Request-Id if missing', () => {
    const mw = new RequestIdMiddleware();
    const req: any = { headers: {} };
    const res: any = { setHeader: jest.fn() };
    const next = jest.fn();

    mw.use(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith('X-Request-Id', expect.any(String));
    expect(next).toHaveBeenCalled();
  });

  it('preserves existing X-Request-Id', () => {
    const mw = new RequestIdMiddleware();
    const req: any = { headers: { 'x-request-id': 'abc' } };
    const res: any = { setHeader: jest.fn() };
    const next = jest.fn();

    mw.use(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith('X-Request-Id', 'abc');
    expect(next).toHaveBeenCalled();
  });
});
