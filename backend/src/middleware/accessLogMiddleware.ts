import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";

/**
 * Access Logging Middleware:
 * Mencatat seluruh HTTP request sebagai JSON terstruktur ke console (stdout)
 * untuk ditarik oleh Filebeat menuju Elasticsearch (tanpa menulis file log lokal).
 */
export const accessLogger = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = process.hrtime.bigint();

    res.on("finish", () => {
      try {
        const endTime = process.hrtime.bigint();
        const latencyMs = Number(endTime - startTime) / 1_000_000;

        const ip =
          (req.headers["cf-connecting-ip"] as string) ||
          (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
          req.ip ||
          req.socket.remoteAddress ||
          "unknown";

        logger.access({
          method: req.method,
          request_url: req.originalUrl || req.url,
          status_code: res.statusCode,
          latency_ms: Math.round(latencyMs * 100) / 100,
          client_ip: String(ip),
          user_agent_raw: req.headers["user-agent"] || "unknown",
          referrer: req.headers["referer"] || req.headers["referrer"] || null,
          content_length: res.getHeader("content-length")
            ? Number(res.getHeader("content-length"))
            : null,
          http_version: req.httpVersion,
        });
      } catch (err: any) {
        logger.error("Failed to emit access log", { error_message: err?.message || String(err) });
      }
    });

    next();
  };
};
