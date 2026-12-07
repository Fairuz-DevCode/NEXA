export default () => ({
  nodeEnv: process.env.NODE_ENV,
  port: Number(process.env.PORT),
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS),
  cache: { ttlSeconds: Number(process.env.CACHE_TTL_SECONDS) },
  idempotency: { ttlSeconds: Number(process.env.IDEMPOTENCY_TTL_SECONDS) },
  rateLimit: {
    max: Number(process.env.RATE_LIMIT_MAX),
    windowSeconds: Number(process.env.RATE_LIMIT_WINDOW_SECONDS),
  },
  upload: {
    directory: process.env.PUBLIC_ASSET_DIR,
    maxBytes: Number(process.env.UPLOAD_MAX_BYTES),
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
  },
  google: { clientId: process.env.GOOGLE_CLIENT_ID },
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM,
  },
  database: {
    url: process.env.DATABASE_URL,
    replicaUrl: process.env.DATABASE_REPLICA_URL,
  },
  redis: {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD,
  },
  midtrans: {
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY,
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  },
  biteship: {
    apiKey: process.env.BITESHIP_API_KEY,
    baseUrl: process.env.BITESHIP_BASE_URL,
    couriers: process.env.BITESHIP_COURIERS,
    requestTimeoutMs: Number(process.env.BITESHIP_REQUEST_TIMEOUT_MS),
    deliveryType: process.env.BITESHIP_DELIVERY_TYPE,
    deliveryTime: process.env.BITESHIP_DELIVERY_TIME,
    deliveryLeadDays: Number(process.env.BITESHIP_DELIVERY_LEAD_DAYS),
    origin: {
      latitude: Number(process.env.BITESHIP_ORIGIN_LAT),
      longitude: Number(process.env.BITESHIP_ORIGIN_LNG),
      postalCode: process.env.BITESHIP_ORIGIN_POSTAL_CODE,
      address: process.env.BITESHIP_ORIGIN_ADDRESS,
      contactName: process.env.BITESHIP_ORIGIN_CONTACT_NAME,
      contactPhone: process.env.BITESHIP_ORIGIN_CONTACT_PHONE,
    },
  },
  backup: {
    retentionDays: Number(process.env.BACKUP_RETENTION_DAYS),
  },
});
