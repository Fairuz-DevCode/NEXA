import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { CacheService } from '../services/cache.service';

export const INVALIDATE_CACHE_KEY = 'invalidate_cache';
export const InvalidateCache = (pattern: string) =>
  SetMetadata(INVALIDATE_CACHE_KEY, pattern);

@Injectable()
export class InvalidateCacheInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly cache: CacheService,
  ) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const pattern = this.reflector.getAllAndOverride<string>(
      INVALIDATE_CACHE_KEY,
      [context.getHandler(), context.getClass()],
    );
    const response = context.switchToHttp().getResponse();
    return next.handle().pipe(
      tap(() => {
        if (pattern && response.statusCode >= 200 && response.statusCode < 300)
          this.cache.deleteByPattern(pattern).catch(() => undefined);
      }),
    );
  }
}
