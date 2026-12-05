import {
  CallHandler,
  ExecutionContext,
  GatewayTimeoutException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import {
  Observable,
  TimeoutError,
  catchError,
  throwError,
  timeout,
} from 'rxjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RequestTimeoutInterceptor implements NestInterceptor {
  constructor(private readonly config: ConfigService) {}
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const timeoutMs = this.config.getOrThrow<number>('REQUEST_TIMEOUT_MS');
    return next.handle().pipe(
      timeout(timeoutMs),
      catchError((error: unknown) =>
        error instanceof TimeoutError
          ? throwError(
              () =>
                new GatewayTimeoutException(
                  'Request timed out. Please try again later.',
                ),
            )
          : throwError(() => error),
      ),
    );
  }
}
