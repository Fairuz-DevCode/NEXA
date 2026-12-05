import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { PrismaModule } from './core/prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import configuration from './core/config/configuration';
import { validateEnvironment } from './core/config/env.validation';
import { RedisModule } from './core/redis/redis.module';
import { MidtransModule } from './integrations/midtrans/midtrans.module';
import { BiteshipModule } from './integrations/biteship/biteship.module';
import { RedisService } from './core/redis/redis.service';
import { SecurityHeadersMiddleware } from './common/middleware/security.middleware';
import { HttpsMiddleware } from './common/middleware/https.middleware';
import { CsrfMiddleware } from './common/middleware/csrf.middleware';
import { RateLimitMiddleware } from './common/middleware/rate-limit.middleware';
import { IdempotencyMiddleware } from './common/middleware/idempotency.middleware';
import { AuditLogMiddleware } from './common/middleware/audit-log.middleware';
import { CacheService } from './common/services/cache.service';
import { AuditService } from './common/services/audit.service';
import { APP_GUARD } from '@nestjs/core';
import { RolesGuard } from './common/guards/roles.guard';
import { OwnershipGuard } from './common/guards/ownership.guard';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { AccessLogInterceptor } from './common/interceptors/access-log.interceptor';
import { RequestTimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import { AddressModule } from './modules/address/address.module';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { CategoryModule } from './modules/category/category.module';
import { CartModule } from './modules/cart/cart.module';
import { ProductModule } from './modules/product/product.module';
import { WishlistModule } from './modules/wishlist/wishlist.module';
import { ReviewModule } from './modules/review/review.module';
import { HealthModule } from './modules/health/health.module';
import { OrderModule } from './modules/order/order.module';
import { PaymentModule } from './modules/payment/payment.module';
import { ShippingModule } from './modules/shipping/shipping.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate: validateEnvironment,
    }),
    PrismaModule,
    RedisModule,
    MidtransModule,
    BiteshipModule,
    AddressModule,
    UserModule,
    AuthModule,
    CategoryModule,
    CartModule,
    ProductModule,
    WishlistModule,
    ReviewModule,
    HealthModule,
    OrderModule,
    PaymentModule,
    ShippingModule,
    AdminModule,
  ],
  providers: [
    CacheService,
    AuditService,
    AllExceptionsFilter,
    AccessLogInterceptor,
    RequestTimeoutInterceptor,
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: OwnershipGuard },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(
        SecurityHeadersMiddleware,
        HttpsMiddleware,
        RateLimitMiddleware,
        CsrfMiddleware,
        IdempotencyMiddleware,
        AuditLogMiddleware,
      )
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
