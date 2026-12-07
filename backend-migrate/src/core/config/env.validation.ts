import { plainToInstance } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsInt,
  IsNumber,
  IsString,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

class EnvironmentVariables {
  @IsIn(['development', 'test', 'production'])
  NODE_ENV!: string;

  @IsInt()
  @Min(1)
  PORT!: number;

  @IsInt() @Min(1) REQUEST_TIMEOUT_MS!: number;
  @IsInt() @Min(1) CACHE_TTL_SECONDS!: number;
  @IsInt() @Min(1) IDEMPOTENCY_TTL_SECONDS!: number;
  @IsInt() @Min(1) RATE_LIMIT_MAX!: number;
  @IsInt() @Min(1) RATE_LIMIT_WINDOW_SECONDS!: number;
  @IsString() @MinLength(1) PUBLIC_ASSET_DIR!: string;
  @IsInt() @Min(1) UPLOAD_MAX_BYTES!: number;

  @IsString()
  @MinLength(1)
  DATABASE_URL!: string;

  @IsString() @MinLength(1) MIDTRANS_SERVER_KEY!: string;
  @IsString() @MinLength(1) MIDTRANS_CLIENT_KEY!: string;
  @IsBoolean() MIDTRANS_IS_PRODUCTION!: boolean;

  @IsString()
  @MinLength(32)
  JWT_ACCESS_SECRET!: string;

  @IsString()
  @MinLength(32)
  JWT_REFRESH_SECRET!: string;

  @IsString()
  REDIS_HOST!: string;

  @IsInt()
  @Min(1)
  REDIS_PORT!: number;

  @IsString() @MinLength(1) BITESHIP_BASE_URL!: string;
  @IsString() @MinLength(1) BITESHIP_API_KEY!: string;
  @IsString() @MinLength(1) BITESHIP_COURIERS!: string;
  @IsInt() @Min(1) BITESHIP_REQUEST_TIMEOUT_MS!: number;
  @IsString() @MinLength(1) BITESHIP_DELIVERY_TYPE!: string;
  @IsString() @MinLength(1) BITESHIP_DELIVERY_TIME!: string;
  @IsInt() @Min(0) BITESHIP_DELIVERY_LEAD_DAYS!: number;
  @IsNumber() BITESHIP_ORIGIN_LAT!: number;
  @IsNumber() BITESHIP_ORIGIN_LNG!: number;
  @IsString() @MinLength(1) BITESHIP_ORIGIN_POSTAL_CODE!: string;
  @IsString() @MinLength(1) BITESHIP_ORIGIN_ADDRESS!: string;
  @IsString() @MinLength(1) BITESHIP_ORIGIN_CONTACT_NAME!: string;
  @IsString() @MinLength(1) BITESHIP_ORIGIN_CONTACT_PHONE!: string;
  @IsInt() @Min(1) BACKUP_RETENTION_DAYS!: number;
  @IsOptional() @IsString() @MinLength(1) GOOGLE_CLIENT_ID?: string;
  @IsOptional() @IsString() @MinLength(1) SMTP_HOST?: string;
  @IsOptional() @IsInt() @Min(1) SMTP_PORT?: number;
  @IsOptional() @IsString() @MinLength(1) SMTP_USER?: string;
  @IsOptional() @IsString() @MinLength(1) SMTP_PASS?: string;
  @IsOptional() @IsString() @MinLength(1) SMTP_FROM?: string;
}

export function validateEnvironment(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const normalized = {
    ...config,
    PORT: Number(config.PORT),
    MIDTRANS_IS_PRODUCTION: config.MIDTRANS_IS_PRODUCTION === 'true',
    REQUEST_TIMEOUT_MS: Number(config.REQUEST_TIMEOUT_MS),
    CACHE_TTL_SECONDS: Number(config.CACHE_TTL_SECONDS),
    IDEMPOTENCY_TTL_SECONDS: Number(config.IDEMPOTENCY_TTL_SECONDS),
    REDIS_PORT: Number(config.REDIS_PORT),
    BITESHIP_ORIGIN_LAT: Number(config.BITESHIP_ORIGIN_LAT),
    BITESHIP_ORIGIN_LNG: Number(config.BITESHIP_ORIGIN_LNG),
    BITESHIP_REQUEST_TIMEOUT_MS: Number(config.BITESHIP_REQUEST_TIMEOUT_MS),
    BITESHIP_DELIVERY_LEAD_DAYS: Number(config.BITESHIP_DELIVERY_LEAD_DAYS),
    BACKUP_RETENTION_DAYS: Number(config.BACKUP_RETENTION_DAYS),
    RATE_LIMIT_MAX: Number(config.RATE_LIMIT_MAX),
    RATE_LIMIT_WINDOW_SECONDS: Number(config.RATE_LIMIT_WINDOW_SECONDS),
    UPLOAD_MAX_BYTES: Number(config.UPLOAD_MAX_BYTES),
    SMTP_PORT: Number(config.SMTP_PORT ?? 587),
  };
  const environment = plainToInstance(EnvironmentVariables, normalized);
  const errors = validateSync(environment, { whitelist: true });

  if (errors.length > 0) {
    const messages = errors.flatMap((error) =>
      Object.values(error.constraints ?? {}),
    );
    throw new Error(
      `Invalid environment configuration: ${messages.join('; ')}`,
    );
  }

  return normalized;
}
