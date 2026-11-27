import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";

// Daftar key sensitif yang wajib di-masking
const SENSITIVE_KEYS = new Set([
  "password",
  "confirm_password",
  "token",
  "refresh_token",
  "access_token",
  "authorization",
  "secret",
  "cvv",
  "card_number",
  "otp",
  "pin",
]);

/**
 * Melakukan sensor rekursif terhadap data sensitif agar tidak bocor ke log
 */
export const sanitizeData = (data: any): any => {
  if (!data || typeof data !== "object") return data;

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeData(item));
  }

  const sanitized: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      sanitized[key] = "[REDACTED]";
    } else if (typeof value === "object" && value !== null) {
      sanitized[key] = sanitizeData(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
};

export interface AuditEventParams {
  userId?: number | null;
  action: string;
  method?: string;
  path?: string;
  statusCode?: number;
  ip?: string;
  userAgent?: string;
  resourceType?: string;
  resourceId?: string | number;
  changes?: {
    before?: any;
    after?: any;
  };
  details?: Record<string, any>;
}

/**
 * Programmatic Audit Logger:
 * Mengirim audit event terstruktur hanya ke console (stdout -> Filebeat -> Elasticsearch)
 * melalui pipeline Log Management, tanpa menyimpan log ke database PostgreSQL atau file lokal.
 */
export const recordAuditEvent = async (params: AuditEventParams) => {
  try {
    const sanitizedChanges = params.changes
      ? {
          before: sanitizeData(params.changes.before),
          after: sanitizeData(params.changes.after),
        }
      : undefined;

    const sanitizedDetails = {
      ...sanitizeData(params.details || {}),
      ...(sanitizedChanges ? { changes: sanitizedChanges } : {}),
      ...(params.resourceType ? { resource_type: params.resourceType } : {}),
      ...(params.resourceId ? { resource_id: String(params.resourceId) } : {}),
    };

    // Kirim sebagai JSON terstruktur ke stdout agar ditarik Filebeat ke Elasticsearch
    logger.audit({
      user_id: params.userId || null,
      action: params.action,
      method: params.method || "EVENT",
      request_path: params.path || "system",
      status_code: params.statusCode || 200,
      client_ip: params.ip || "127.0.0.1",
      user_agent_raw: params.userAgent || "internal",
      audit_details: sanitizedDetails,
    });
  } catch (err: any) {
    logger.warn("Failed to record audit event", { error_message: err?.message || String(err) });
  }
};

/**
 * Audit Logging Middleware:
 * Mencatat mutasi HTTP (POST, PUT, PATCH, DELETE) secara otomatis ke Log Management (stdout -> Filebeat -> Elasticsearch).
 */
export const auditLogger = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method === "GET" || req.path.includes("/health")) {
      return next();
    }

    const startTime = Date.now();
    const originalSend = res.send.bind(res);

    res.send = (body: any) => {
      const userId = (req as any).user?.id || null;
      const ip =
        (req.headers["cf-connecting-ip"] as string) ||
        (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
        req.ip ||
        req.socket.remoteAddress ||
        "unknown";
      const userAgent = req.headers["user-agent"] || "unknown";
      const path = req.originalUrl || req.url;
      const method = req.method;
      const statusCode = res.statusCode;
      const latencyMs = Date.now() - startTime;

      const action = `${method} ${req.baseUrl || ""}${req.path}`;
      const sanitizedBody = sanitizeData(req.body);

      const details = {
        latencyMs,
        body: sanitizedBody && Object.keys(sanitizedBody).length > 0 ? sanitizedBody : undefined,
      };

      recordAuditEvent({
        userId,
        action,
        method,
        path,
        statusCode,
        ip,
        userAgent,
        details,
      }).catch(() => {});

      return originalSend(body);
    };

    next();
  };
};
