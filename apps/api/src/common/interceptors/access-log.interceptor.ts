import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class AccessLogInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const started = process.hrtime.bigint();
    return next.handle().pipe(
      tap(() => {
        const latencyMs = Number(process.hrtime.bigint() - started) / 1_000_000;
        process.stdout.write(
          `${JSON.stringify({ '@timestamp': new Date().toISOString(), log_type: 'access', method: request.method, request_url: request.originalUrl ?? request.url, status_code: response.statusCode, latency_ms: Math.round(latencyMs * 100) / 100, client_ip: request.ip ?? request.socket?.remoteAddress, user_agent_raw: request.headers['user-agent'] ?? null })}\n`,
        );
      }),
    );
  }
}
