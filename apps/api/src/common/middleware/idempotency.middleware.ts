import { ConflictException, Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../core/redis/redis.service';

@Injectable()
export class IdempotencyMiddleware implements NestMiddleware {
  constructor(
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}

  async use(
    request: any,
    response: any,
    next: (error?: unknown) => void,
  ): Promise<void> {
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return next();
    const pathname = String(request.originalUrl ?? request.url).split('?')[0];
    if (pathname.startsWith('/api/health') || pathname.startsWith('/api/auth/login') || pathname.startsWith('/api/auth/register') || pathname.startsWith('/api/auth/refresh') || pathname.startsWith('/api/auth/google') || pathname.startsWith('/api/payments/notification')) return next();
    const key =
      request.headers['idempotency-key'] ??
      request.headers['x-idempotency-key'];
    if (!key) return next();

    const redisKey = `idempotency:${key}`;
    const ttl = this.config.getOrThrow<number>('idempotency.ttlSeconds');
    const acquired = await this.redis.set(
      redisKey,
      JSON.stringify({ status: 'processing' }),
      'EX',
      ttl,
      'NX',
    );
    if (!acquired) {
      const current = await this.redis.get(redisKey);
      const parsed = current ? JSON.parse(current) : null;
      if (parsed?.status === 'processing')
        return next(
          new ConflictException(
            'A request with this idempotency key is currently being processed',
          ),
        );
      if (parsed?.status === 'completed') {
        response.setHeader('X-Idempotent-Replay', 'true');
        return response.status(parsed.statusCode).send(parsed.body);
      }
      return next();
    }

    const originalJson = response.json.bind(response);
    response.json = (body: unknown) => {
      if (response.statusCode >= 200 && response.statusCode < 300) {
        this.redis
          .set(
            redisKey,
            JSON.stringify({
              status: 'completed',
              statusCode: response.statusCode,
              body,
            }),
            'EX',
            ttl,
          )
          .catch(() => undefined);
      } else {
        this.redis.del(redisKey).catch(() => undefined);
      }
      return originalJson(body);
    };
    next();
  }
}
