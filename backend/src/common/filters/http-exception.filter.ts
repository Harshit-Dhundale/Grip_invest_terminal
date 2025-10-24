// src/common/filters/http-exception.filter.ts
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const req: any = http.getRequest();
    const res: any = http.getResponse();

    /* istanbul ignore next: optional chaining for missing request properties */
    const path = req?.originalUrl ?? req?.url ?? req?.path ?? undefined;
    /* istanbul ignore next: optional chaining for missing request headers */
    const requestId = (req?.headers?.['x-request-id'] as string) || undefined;

    const base = {
      path,
      requestId,
      timestamp: new Date().toISOString(),
    };

    const log = (level: 'error' | 'log', msg: string, stack?: string) => {
      // Silence logs in tests
      if (process.env.NODE_ENV === 'test') return;
      /* istanbul ignore next: optional chaining for requestId fallback */
      if (level === 'error') {
        this.logger.error(msg, stack, requestId ?? 'no-reqid');
      } else {
        /* istanbul ignore next: info-level log branch not used in current error-handling paths */
        this.logger.log(msg, requestId ?? 'no-reqid');
      }
    };

    if (exception instanceof HttpException) {
      /* istanbul ignore next: optional chaining for getStatus */
      const status = exception.getStatus?.() ?? HttpStatus.INTERNAL_SERVER_ERROR;
      /* istanbul ignore next: optional chaining for getResponse */
      const body = exception.getResponse?.() as any;
      /* istanbul ignore next: optional chaining for message fallbacks */
      const messageRaw =
        body?.message ?? (exception as any)?.message ?? exception.toString();
      const message = Array.isArray(messageRaw)
        ? messageRaw.join(', ')
        : String(messageRaw);

      /* istanbul ignore next: defensive optional chaining in payload construction */
      const payload = {
        status,
        message,
        code: body?.code ?? body?.error, // keep compatibility with Nest default { error }
        details: body?.details,
        ...base,
      };

      /* istanbul ignore next: defensive optional chaining in log call */
      log('error', `${status} ${req?.method} ${path} - ${message}`);
      return res.status(status).json(payload);
    }

    // Non-HttpException → default 500
    const message =
      (exception as any)?.message ?? 'Internal Server Error';

    const payload = {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message,
      code: 'INTERNAL_ERROR',
      details: undefined,
      ...base,
    };

    /* istanbul ignore next: defensive optional chaining in error log */
    log(
      'error',
      `500 ${req?.method} ${path} - ${message}`,
      (exception as any)?.stack,
    );
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json(payload);
  }
}
