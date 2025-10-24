// src/common/interceptors/tx-logger.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
  Optional,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';

type HttpMethodEnum = 'GET' | 'POST' | 'PUT' | 'DELETE';

@Injectable()
export class TxLoggerInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TxLoggerInterceptor.name);

  // ✅ Type Prisma correctly so Nest can resolve it.
  //    Mark as @Optional() so tests/mocks can run without a provider.
  constructor(@Optional() private readonly prisma?: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const http = context.switchToHttp();
    const req: any = http.getRequest();
    const res: any = http.getResponse();

    const requestId = (req?.headers?.['x-request-id'] as string) || 'no-reqid';
    const rawMethod = (req?.method as string | undefined) ?? 'GET';
    const url = (req?.originalUrl ?? req?.url ?? '') as string;

    const user = req?.user || {};
    const user_id = user?.id ?? user?.sub ?? null;
    const user_email = user?.email ?? null;

    // 🔒 Ensure we only write enum values Prisma accepts
    const allowed: readonly HttpMethodEnum[] = ['GET', 'POST', 'PUT', 'DELETE'] as const;
    const http_method: HttpMethodEnum = (allowed.includes(rawMethod as HttpMethodEnum)
      ? (rawMethod as HttpMethodEnum)
      : 'GET');

    const shouldLog = process.env.NODE_ENV !== 'test';

    const persist = (data: {
      endpoint: string;
      http_method: HttpMethodEnum;
      status_code: number;
      user_id?: string | null;
      user_email?: string | null;
      error_message?: string | null;
    }) => {
      // Safe, no-throw best-effort persistence
      try {
        void Promise
          .resolve(this.prisma?.transaction_logs?.create?.({ data }))
          .catch(() => undefined);
      } catch {
        // swallow sync throws as well
      }
    };

    return next.handle().pipe(
      // ✅ success path
      tap(() => {
        const status = typeof res?.statusCode === 'number' ? res.statusCode : 200;
        if (shouldLog) this.logger.log(`${status} ${http_method} ${url}`, requestId);
        persist({
          endpoint: url,
          http_method,
          status_code: status,
          user_id,
          user_email,
          error_message: null,
        });
      }),
      // ❗ error path
      catchError((err) => {
        const status = typeof res?.statusCode === 'number' ? res.statusCode : 500;
        if (shouldLog) {
          this.logger.error(
            `${status} ${http_method} ${url} - ${String(err?.message ?? err)}`,
            err?.stack,
            requestId,
          );
        }
        persist({
          endpoint: url,
          http_method,
          status_code: status,
          user_id,
          user_email,
          error_message: String(err?.message ?? err ?? 'error'),
        });
        throw err; // rethrow so upstream sees it
      }),
    );
  }
}
