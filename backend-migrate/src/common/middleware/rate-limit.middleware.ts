import { Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../core/redis/redis.service';

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  constructor(
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}
  async use(
    request: any,
    response: any,
    next: (error?: unknown) => void,
  ): Promise<void> {
    if (
      this.config.getOrThrow<string>('nodeEnv') !== 'production' ||
      process.env.DISABLE_RATE_LIMIT === 'true'
    )
      return next();
    const ip =
      request.headers['cf-connecting-ip'] ??
      request.ip ??
      request.socket?.remoteAddress;
    const key = `ratelimit:${ip}`;
    const limit = this.config.getOrThrow<number>('RATE_LIMIT_MAX');
    const windowSeconds = this.config.getOrThrow<number>(
      'RATE_LIMIT_WINDOW_SECONDS',
    );
    const current = await this.redis.incr(key);
    if (current === 1) await this.redis.expire(key, windowSeconds);
    response.setHeader('X-RateLimit-Limit', limit);
    response.setHeader('X-RateLimit-Remaining', Math.max(0, limit - current));
    if (current > limit) {
      const retryAfter = await this.redis.ttl(key);
      response.setHeader(
        'Retry-After',
        retryAfter > 0 ? retryAfter : windowSeconds,
      );
      return response.status(429).json({
        status: 'fail',
        message: 'Too many requests, please slow down.',
        retryAfter: retryAfter > 0 ? retryAfter : windowSeconds,
      });
    }
    next();
  }
}
