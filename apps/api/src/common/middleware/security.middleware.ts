import { Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';

@Injectable()
export class SecurityHeadersMiddleware implements NestMiddleware {
  private readonly helmetMiddleware = helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
  });
  constructor(private readonly config: ConfigService) {}
  use(request: any, response: any, next: () => void): void {
    if (this.config.getOrThrow<string>('nodeEnv') !== 'production')
      return next();
    this.helmetMiddleware(request, response, next);
  }
}
