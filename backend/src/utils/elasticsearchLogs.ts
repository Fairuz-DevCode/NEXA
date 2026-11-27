import env from "../config/env.js";
import prisma from "../config/prisma.js";
import { logger } from "./logger.js";

export interface EsAuditHit {
  id: string;
  created_at: Date;
  user_id: number | null;
  action: string;
  method: string;
  path: string;
  status_code: number;
  ip_address: string;
  resource_id?: string | null;
}

export interface MappedAuditLogEntry {
  id: string;
  created_at: Date;
  actor: string;
  action: string;
  method: string;
  path: string;
  target: string;
  status_code: number;
  ip_address: string;
}

const ES_TIMEOUT_MS = 2500;

async function runElasticsearchSearch(body: Record<string, unknown>): Promise<any | null> {
  const baseUrl = env.ELASTICSEARCH_URL.replace(/\/+$/, "");
  const indexPattern = env.ELASTICSEARCH_INDEX_PATTERN;
  const endpoint = `${baseUrl}/${encodeURIComponent(indexPattern)}/_search`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(ES_TIMEOUT_MS),
    });

    if (res.status === 404) {
      // Index belum terbentuk (belum ada log yang masuk ke Filebeat/ES)
      return null;
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      logger.warn("Elasticsearch log query returned non-OK status", {
        status_code: res.status,
        response_snippet: errText.slice(0, 200),
      });
      return null;
    }

    return await res.json();
  } catch (err: any) {
    logger.warn("Elasticsearch log query failed", {
      error_message: err?.message || String(err),
    });
    return null;
  }
}

function parseEsHit(hit: any): EsAuditHit {
  const src = hit?._source || {};
  const details = src.audit_details || {};
  const timestamp = src["@timestamp"] ? new Date(src["@timestamp"]) : new Date();
  const rawUserId = src.user_id !== null && src.user_id !== undefined ? Number(src.user_id) : null;

  return {
    id: String(hit?._id || `${timestamp.getTime()}-${Math.random()}`),
    created_at: Number.isNaN(timestamp.getTime()) ? new Date() : timestamp,
    user_id: rawUserId && !Number.isNaN(rawUserId) ? rawUserId : null,
    action: String(src.action || src.message || "-"),
    method: String(src.method || "EVENT"),
    path: String(src.request_path || src.path || "system"),
    status_code: Number(src.status_code ?? 200),
    ip_address: String(src.client_ip || "unknown"),
    resource_id: details.resource_id ? String(details.resource_id) : null,
  };
}

export async function searchAuditLogsFromEs(options: {
  limit?: number;
  offset?: number;
}): Promise<{ total: number; hits: EsAuditHit[] }> {
  const limit = Math.max(1, Math.min(500, options.limit ?? 50));
  const offset = Math.max(0, options.offset ?? 0);

  const data = await runElasticsearchSearch({
    from: offset,
    size: limit,
    track_total_hits: true,
    sort: [{ "@timestamp": { order: "desc", unmapped_type: "date" } }],
    query: {
      bool: {
        filter: [{ match: { log_type: "audit" } }],
      },
    },
  });

  if (!data?.hits) {
    return { total: 0, hits: [] };
  }

  const total =
    typeof data.hits.total === "number"
      ? data.hits.total
      : Number(data.hits.total?.value ?? 0);
  const hits = Array.isArray(data.hits.hits) ? data.hits.hits.map(parseEsHit) : [];

  return { total, hits };
}

export async function countAuditLogsFromEs(options?: {
  maxStatusExclusive?: number;
}): Promise<number> {
  const filter: Record<string, unknown>[] = [{ match: { log_type: "audit" } }];
  if (options?.maxStatusExclusive !== undefined) {
    filter.push({ range: { status_code: { lt: options.maxStatusExclusive } } });
  }

  const data = await runElasticsearchSearch({
    size: 0,
    track_total_hits: true,
    query: { bool: { filter } },
  });

  if (!data?.hits) return 0;
  return typeof data.hits.total === "number"
    ? data.hits.total
    : Number(data.hits.total?.value ?? 0);
}

export async function fetchRecentSecurityAlertsFromEs(options: {
  since: Date;
  limit?: number;
}): Promise<Array<{ id: string; action: string; path: string; status_code: number; created_at: Date }>> {
  const data = await runElasticsearchSearch({
    size: Math.max(1, Math.min(50, options.limit ?? 5)),
    sort: [{ "@timestamp": { order: "desc", unmapped_type: "date" } }],
    query: {
      bool: {
        filter: [
          { match: { log_type: "audit" } },
          { range: { status_code: { gte: 400 } } },
          { range: { "@timestamp": { gte: options.since.toISOString() } } },
        ],
      },
    },
  });

  if (!data?.hits?.hits || !Array.isArray(data.hits.hits)) {
    return [];
  }

  return data.hits.hits.map((raw: any) => {
    const h = parseEsHit(raw);
    return {
      id: h.id,
      action: h.action,
      path: h.path,
      status_code: h.status_code,
      created_at: h.created_at,
    };
  });
}

export async function mapEsAuditHitsWithActors(hits: EsAuditHit[]): Promise<MappedAuditLogEntry[]> {
  const userIds = Array.from(
    new Set(hits.map((h) => h.user_id).filter((id): id is number => id !== null && id > 0))
  );

  const users =
    userIds.length > 0
      ? await prisma.users.findMany({
          where: { id: { in: userIds } },
          select: { id: true, name: true, role: true },
        })
      : [];
  const userMap = new Map(users.map((u) => [u.id, u]));

  return hits.map((h) => {
    const user = h.user_id ? userMap.get(h.user_id) : undefined;
    const actor = user
      ? `${user.name} (${user.role === "admin" ? "Admin" : "User"})`
      : "Guest / System";
    const target = h.resource_id ? `${h.path} (#${h.resource_id})` : h.path || h.ip_address;

    return {
      id: h.id,
      created_at: h.created_at,
      actor,
      action: h.action,
      method: h.method,
      path: h.path,
      target,
      status_code: h.status_code,
      ip_address: h.ip_address,
    };
  });
}
