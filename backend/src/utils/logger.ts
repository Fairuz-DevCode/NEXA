import env from "../config/env.js";

export type LogLevel = "info" | "warn" | "error";
export type LogType = "access" | "audit" | "app";

interface StructuredLogPayload {
  level?: LogLevel;
  log_type: LogType;
  message?: string;
  [key: string]: unknown;
}

/**
 * Menulis log terstruktur berformat JSON single-line ke console (stdout/stderr)
 * agar ditarik oleh Filebeat dan disimpan ke Elasticsearch (tanpa menyimpan file log di aplikasi).
 */
export function writeConsoleLog(payload: StructuredLogPayload): void {
  const { level = "info", ...rest } = payload;
  const entry = {
    "@timestamp": new Date().toISOString(),
    service_name: "nexa-backend",
    env: env.NODE_ENV,
    level,
    ...rest,
  };

  const line = JSON.stringify(entry) + "\n";
  if (level === "error" || level === "warn") {
    process.stderr.write(line);
  } else {
    process.stdout.write(line);
  }
}

export const logger = {
  info(message: string, meta: Record<string, unknown> = {}): void {
    writeConsoleLog({ level: "info", log_type: "app", message, ...meta });
  },
  warn(message: string, meta: Record<string, unknown> = {}): void {
    writeConsoleLog({ level: "warn", log_type: "app", message, ...meta });
  },
  error(message: string, meta: Record<string, unknown> = {}): void {
    writeConsoleLog({ level: "error", log_type: "app", message, ...meta });
  },
  access(meta: Record<string, unknown>): void {
    writeConsoleLog({ level: "info", log_type: "access", ...meta });
  },
  audit(meta: Record<string, unknown>): void {
    writeConsoleLog({ level: "info", log_type: "audit", ...meta });
  },
};

export default logger;
