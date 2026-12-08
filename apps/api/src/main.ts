import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { AccessLogInterceptor } from './common/interceptors/access-log.interceptor';
import { RequestTimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import hpp from 'hpp';
import path from 'node:path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  app.setGlobalPrefix('api');
  app.set('trust proxy', 1);
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || config.get<string>('nodeEnv') !== 'production') return callback(null, true);
      const allowed = (process.env.ALLOWED_ORIGINS ?? '').split(',').map((value) => value.trim()).filter(Boolean);
      const clientUrl = process.env.CLIENT_URL;
      const isAllowed = [clientUrl, ...allowed].includes(origin) || /^https:\/\/([a-z0-9-]+\.)?nexa\.com$/.test(origin);
      callback(isAllowed ? null : new Error('CORS policy violation'), isAllowed);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Idempotency-Key', 'x-csrf-token', 'csrf-token'],
    exposedHeaders: ['X-Idempotent-Replay', 'X-Cache', 'X-RateLimit-Limit', 'X-RateLimit-Remaining', 'Retry-After'],
    maxAge: 86400,
  });
  app.use(hpp());
  app.useBodyParser('json', { limit: '1mb' });
  app.useBodyParser('urlencoded', { limit: '1mb', extended: true });
  const publicDir = process.env.PUBLIC_ASSET_DIR ?? path.resolve(process.cwd(), 'public');
  app.useStaticAssets(publicDir, { prefix: '/public/' });
  const productDir = path.join(publicDir, 'img/products');
  const avatarDir = path.join(publicDir, 'img/avatars');
  for (const prefix of ['/img/products/', '/uploads/products/']) app.useStaticAssets(productDir, { prefix });
  for (const prefix of ['/img/avatars/', '/uploads/avatars/']) app.useStaticAssets(avatarDir, { prefix });
  app.useStaticAssets(path.join(publicDir, 'img'), { prefix: '/uploads/' });
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(app.get(AllExceptionsFilter));
  app.useGlobalInterceptors(
    app.get(AccessLogInterceptor),
    app.get(RequestTimeoutInterceptor),
  );
  await app.listen(config.getOrThrow<number>('port'));
}
bootstrap();
