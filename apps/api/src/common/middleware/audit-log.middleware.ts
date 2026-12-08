import { Injectable, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const SENSITIVE_KEYS = new Set([
  'password',
  'confirm_password',
  'token',
  'refresh_token',
  'access_token',
  'authorization',
  'secret',
  'cvv',
  'card_number',
  'otp',
  'pin',
]);

export function sanitizeData(data: unknown): unknown {
  if (!data || typeof data !== 'object') return data;
  if (Array.isArray(data)) return data.map(sanitizeData);
  return Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      SENSITIVE_KEYS.has(key.toLowerCase())
        ? '[REDACTED]'
        : typeof value === 'object'
          ? sanitizeData(value)
          : value,
    ]),
  );
}

@Injectable()
export class AuditLogMiddleware implements NestMiddleware {
  constructor(private readonly config: ConfigService) {}
  use(request: any, response: any, next: () => void): void {
    if (request.method === 'GET' || request.path.includes('/health'))
      return next();
    const started = Date.now();
    const originalJson = response.json.bind(response);
    response.json = (body: unknown) => {
      if (this.config.getOrThrow<string>('nodeEnv') !== 'test') {
        process.stdout.write(
          `${JSON.stringify({ '@timestamp': new Date().toISOString(), log_type: 'audit', user_id: request.user?.id ?? null, action: `${request.method} ${request.originalUrl}`, method: request.method, request_path: request.originalUrl, status_code: response.statusCode, latency_ms: Date.now() - started, client_ip: request.ip, user_agent_raw: request.headers['user-agent'], audit_details: { body: sanitizeData(request.body) } })}\n`,
        );
      }
      return originalJson(body);
    };
    next();
  }
}
