import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, from, switchMap, tap } from 'rxjs';
import { RedisService } from '../../core/redis/redis.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  constructor(
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    if (request.method !== 'GET') return next.handle();
    const key = `cache:${request.originalUrl ?? request.url}`;
    return from(this.redis.get(key)).pipe(
      switchMap((cached) => {
        if (cached) {
          response.setHeader('X-Cache', 'HIT');
          return from([JSON.parse(cached)]);
        }
        response.setHeader('X-Cache', 'MISS');
        const ttl = this.config.getOrThrow<number>('cache.ttlSeconds');
        return next
          .handle()
          .pipe(
            tap((body) =>
              this.redis
                .set(key, JSON.stringify(body), 'EX', ttl)
                .catch(() => undefined),
            ),
          );
      }),
    );
  }
}
