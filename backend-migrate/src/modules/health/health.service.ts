import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';
import { RedisService } from '../../core/redis/redis.service';
@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}
  async check() {
    const checks: any = {
      database: { status: 'down' },
      redis: { status: 'down' },
    };
    let healthy = true;
    const dbStart = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = { status: 'up', latencyMs: Date.now() - dbStart };
    } catch (error) {
      healthy = false;
      checks.database = { status: 'down', error: (error as Error).message };
    }
    const redisStart = Date.now();
    try {
      const pong = await this.redis.ping();
      if (pong === 'PONG')
        checks.redis = { status: 'up', latencyMs: Date.now() - redisStart };
      else {
        healthy = false;
        checks.redis = { status: 'down', error: 'Unexpected ping response' };
      }
    } catch (error) {
      healthy = false;
      checks.redis = { status: 'down', error: (error as Error).message };
    }
    const memory = process.memoryUsage();
    return {
      status: healthy ? 'healthy' : 'degraded',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      totalResponseTimeMs: 0,
      checks,
      system: {
        memory: {
          rssMB: Math.round(memory.rss / 1048576),
          heapUsedMB: Math.round(memory.heapUsed / 1048576),
          heapTotalMB: Math.round(memory.heapTotal / 1048576),
        },
        nodeVersion: process.version,
      },
      httpStatus: healthy ? 200 : 503,
    };
  }
}
