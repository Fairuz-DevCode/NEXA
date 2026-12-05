import { Module } from '@nestjs/common';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { InvalidateCacheInterceptor } from '../../common/interceptors/invalidate-cache.interceptor';

@Module({
  controllers: [CategoryController],
  providers: [CategoryService, InvalidateCacheInterceptor],
})
export class CategoryModule {}
