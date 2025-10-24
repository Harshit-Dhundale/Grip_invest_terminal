// test/http-exception.filter.arraymsg.spec.ts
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

it('joins array message and preserves code on HttpException', () => {
  const statusMock = jest.fn().mockReturnThis();
  const jsonMock = jest.fn();
  const res = { status: statusMock, json: jsonMock } as any;
  const req = { method: 'POST', url: '/arr', headers: {} } as any;

  const filter = new HttpExceptionFilter();
  const host = makeHost(req, res);

  const ex = new HttpException({ message: ['a', 'b'], code: 'X_BAD' }, HttpStatus.UNPROCESSABLE_ENTITY);
  filter.catch(ex, host);

  expect(statusMock).toHaveBeenCalledWith(422);
  const payload = jsonMock.mock.calls[0][0];
  expect(payload).toMatchObject({
    status: 422,
    message: 'a, b',
    code: 'X_BAD',
    path: '/arr',
  });
});
