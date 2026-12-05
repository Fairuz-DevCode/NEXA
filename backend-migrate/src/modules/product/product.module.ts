import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { InvalidateCacheInterceptor } from '../../common/interceptors/invalidate-cache.interceptor';
@Module({
  controllers: [ProductController],
  providers: [ProductService, InvalidateCacheInterceptor],
})
export class ProductModule {}
