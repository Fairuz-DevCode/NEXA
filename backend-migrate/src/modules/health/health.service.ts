import {
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { RedisService } from '../../core/redis/redis.service';

export interface DependencyCheckResult {
  status: 'up' | 'down';
  latencyMs?: number;
  error?: string;
}

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async check() {
    const startTime = Date.now();
    const checks: {
      database: DependencyCheckResult;
      redis: DependencyCheckResult;
    } = {
      database: { status: 'down' },
      redis: { status: 'down' },
    };

    let isHealthy = true;

    // 1. Cek Koneksi Database PostgreSQL via Prisma
    const dbStart = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1;`;
      checks.database = {
        status: 'up',
        latencyMs: Date.now() - dbStart,
      };
    } catch (err: any) {
      isHealthy = false;
      checks.database = {
        status: 'down',
        error: err?.message || 'Failed to query database',
      };
    }

    // 2. Cek Koneksi Redis
    const redisStart = Date.now();
    try {
      const pong = await this.redis.ping();
      if (pong === 'PONG') {
        checks.redis = {
          status: 'up',
          latencyMs: Date.now() - redisStart,
        };
      } else {
        isHealthy = false;
        checks.redis = {
          status: 'down',
          error: 'Unexpected ping response',
        };
      }
    } catch (err: any) {
      isHealthy = false;
      checks.redis = {
        status: 'down',
        error: err?.message || 'Failed to connect to Redis',
      };
    }

    // 3. Info Memory & Uptime
    const memoryUsage = process.memoryUsage();
    const payload = {
      status: isHealthy ? 'healthy' : 'degraded',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      totalResponseTimeMs: Date.now() - startTime,
      checks,
      system: {
        memory: {
          rssMB: Math.round(memoryUsage.rss / 1024 / 1024),
          heapUsedMB: Math.round(memoryUsage.heapUsed / 1024 / 1024),
          heapTotalMB: Math.round(memoryUsage.heapTotal / 1024 / 1024),
        },
        nodeVersion: process.version,
      },
    };

    if (!isHealthy) {
      throw new ServiceUnavailableException(payload);
    }

    return payload;
  }
}