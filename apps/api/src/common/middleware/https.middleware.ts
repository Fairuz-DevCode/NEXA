import { Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class HttpsMiddleware implements NestMiddleware {
  constructor(private readonly config: ConfigService) {}
  use(request: any, response: any, next: () => void): void {
    const url = String(request.originalUrl || request.url || '');
    if (url.startsWith('/api/health') || url === '/health') {
      return next();
    }
    if (
      this.config.getOrThrow<string>('nodeEnv') === 'production' &&
      !request.secure &&
      request.headers['x-forwarded-proto'] !== 'https'
    ) {
      return response.redirect(
        301,
        `https://${request.headers.host}${request.originalUrl}`,
      );
    }
    next();
  }
}
