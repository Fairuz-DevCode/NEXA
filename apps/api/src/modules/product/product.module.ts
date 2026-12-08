import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductCatalogService, ProductService } from './services';

@Module({
  controllers: [ProductController],
  providers: [ProductService, ProductCatalogService],
  exports: [ProductService, ProductCatalogService],
})
export class ProductModule {}