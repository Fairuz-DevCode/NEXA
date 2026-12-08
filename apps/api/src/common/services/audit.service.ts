import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { sanitizeData } from '../middleware/audit-log.middleware';

@Injectable()
export class AuditService {
  constructor(private readonly config: ConfigService) {}
  record(event: {
    userId?: number | null;
    action: string;
    method?: string;
    path?: string;
    statusCode?: number;
    ip?: string;
    resourceType?: string;
    resourceId?: string | number;
    details?: Record<string, unknown>;
  }): void {
    if (this.config.getOrThrow<string>('nodeEnv') === 'test') return;
    process.stdout.write(
      `${JSON.stringify({ '@timestamp': new Date().toISOString(), log_type: 'audit', user_id: event.userId ?? null, action: event.action, method: event.method ?? 'EVENT', request_path: event.path ?? 'system', status_code: event.statusCode ?? 200, client_ip: event.ip, audit_details: { ...(sanitizeData(event.details) as Record<string, unknown>), ...(event.resourceType ? { resource_type: event.resourceType } : {}), ...(event.resourceId ? { resource_id: String(event.resourceId) } : {}) } })}\n`,
    );
  }
}
