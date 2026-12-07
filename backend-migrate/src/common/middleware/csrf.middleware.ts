import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  constructor(private readonly config: ConfigService) {}
  use(request: any, response: any, next: () => void): void {
    if (this.config.getOrThrow<string>('nodeEnv') !== 'production')
      return next();
    const pathname = String(request.originalUrl ?? request.url).split('?')[0];
    if (['/api/health', '/api/auth/login', '/api/auth/register', '/api/auth/refresh', '/api/auth/google', '/api/payments/notification'].includes(pathname)) return next();
    const cookieName = '_csrf_token';
    const token =
      request.cookies?.[cookieName] ?? randomBytes(32).toString('hex');
    if (!request.cookies?.[cookieName])
      response.cookie(cookieName, token, {
        httpOnly: false,
        secure: true,
        sameSite: 'lax',
      });
    if (
      ['GET', 'HEAD', 'OPTIONS'].includes(request.method) ||
      request.headers.authorization?.startsWith('Bearer ')
    )
      return next();
    const header =
      request.headers['x-csrf-token'] ?? request.headers['csrf-token'];
    if (
      typeof header !== 'string' ||
      header.length !== token.length ||
      !timingSafeEqual(Buffer.from(header), Buffer.from(token))
    )
      throw new ForbiddenException('CSRF token validation failed');
    next();
  }
}
