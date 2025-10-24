// test/http-exception.filter.final-branches.spec.ts
// Cover remaining branches in http-exception.filter.ts

import { HttpException, HttpStatus } from '@nestjs/common';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('HttpExceptionFilter – final missing branches', () => {
  it('uses originalUrl + requestId field (not header)', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'POST',
          originalUrl: '/o',
          headers: {}, // no x-request-id header
          requestId: 'RID2', // requestId on req object
        }),
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    filter.catch(new HttpException('err', 400), ctx);

    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
        path: '/o', // from originalUrl
        requestId: undefined, // requestId field not used, only header
        message: 'err',
      }),
    );
  });

  it('uses code from body.code when body.error absent', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    const exc = new HttpException({ message: 'm', code: 'C123' }, 400);
    filter.catch(exc, ctx);

    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
        message: 'm',
        code: 'C123', // from body.code
      }),
    );
  });

  it('joins array message and uses body.error as code', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'POST', url: '/validate', headers: {} }),
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    const exc = new HttpException({ message: ['m1', 'm2'], error: 'BadRequest' }, 400);
    filter.catch(exc, ctx);

    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
        message: 'm1, m2', // joined with ', '
        code: 'BadRequest', // from body.error
      }),
    );
  });

  it('handles HttpException with empty body object', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    const exc = new HttpException({}, 400);
    filter.catch(exc, ctx);

    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
        // message should fall back to exception.toString() or similar
        message: expect.any(String),
        code: undefined, // no code or error in body
      }),
    );
  });

  it('handles non-HttpException with no requestId', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'GET',
          url: '/x',
          headers: {}, // no x-request-id
        }),
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    filter.catch(new Error('boom'), ctx);

    expect(statusMock).toHaveBeenCalledWith(500);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 500,
        path: '/x',
        requestId: undefined,
        message: 'boom',
        code: 'INTERNAL_ERROR',
      }),
    );
  });

  it('uses req.path when url and originalUrl absent', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'GET',
          path: '/from-path', // only path available
          headers: {},
        }),
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    filter.catch(new HttpException('test', 404), ctx);

    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        path: '/from-path',
      }),
    );
  });

  it('handles HttpException with details field', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'POST', url: '/x', headers: {} }),
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    const exc = new HttpException(
      { message: 'Validation failed', details: { field: 'email', reason: 'invalid' } },
      400,
    );
    filter.catch(exc, ctx);

    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
        message: 'Validation failed',
        details: { field: 'email', reason: 'invalid' },
      }),
    );
  });

  it('handles non-HttpException with no message property', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    // Throw a non-Error object
    filter.catch({ weird: 'object' }, ctx);

    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 500,
        message: 'Internal Server Error', // fallback
        code: 'INTERNAL_ERROR',
      }),
    );
  });

  it('handles HttpException with string response (not object)', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ method: 'GET', url: '/x', headers: {} }),
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    // HttpException with string response
    const exc = new HttpException('Simple error message', 403);
    filter.catch(exc, ctx);

    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 403,
        message: 'Simple error message',
        code: undefined, // no code when response is string
      }),
    );
  });

  it('handles request with no method property', () => {
    const filter = new HttpExceptionFilter();
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const ctx: any = {
      switchToHttp: () => ({
        getRequest: () => ({ url: '/x', headers: {} }), // no method
        getResponse: () => ({ status: statusMock, json: jsonMock }),
      }),
    };

    filter.catch(new HttpException('test', 400), ctx);

    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
        message: 'test',
      }),
    );
  });
});
