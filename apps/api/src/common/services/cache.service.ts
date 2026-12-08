import { Injectable, Global} from '@nestjs/common';
import { RedisService } from '../../core/redis/redis.service';

@Global()
@Injectable()
export class CacheService {
  constructor(private readonly redis: RedisService) {}
  async deleteByPattern(pattern: string): Promise<void> {
    let cursor = '0';
    do {
      const [nextCursor, keys] = await this.redis.scan(
        cursor,
        'MATCH',
        pattern,
        'COUNT',
        100,
      );
      cursor = nextCursor;
      if (keys.length) await this.redis.del(...keys);
    } while (cursor !== '0');
  }
}
