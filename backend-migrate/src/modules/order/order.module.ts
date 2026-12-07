import { Module } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderAdminService, OrderService } from './services';

@Module({
  controllers: [OrderController],
  providers: [OrderService, OrderAdminService],
  exports: [OrderService, OrderAdminService],
})
export class OrderModule {}