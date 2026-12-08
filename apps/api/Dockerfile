# syntax=docker/dockerfile:1
# Build context: monorepo root (Streetwear/)

FROM node:22-alpine AS builder

RUN apk add --no-cache openssl

WORKDIR /workspace

# Shared workspace contracts
COPY packages/shared ./packages/shared

# Install API dependencies
COPY apps/api/package*.json ./apps/api/
WORKDIR /workspace/apps/api
RUN npm ci

# Copy API source & Prisma schema
COPY apps/api ./

# Generate Prisma client (dummy URL only for build-time config validation)
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate

# Compile NestJS production bundle (emits dist/apps/api/src/main.js)
RUN npm run build

# Ensure public directory exists even if empty
RUN mkdir -p /workspace/apps/api/public

# ── Production Runner ────────────────────────────────────────
FROM node:22-alpine AS runner

RUN apk add --no-cache openssl wget

ENV NODE_ENV=production
ENV PORT=5000

WORKDIR /app

COPY apps/api/package*.json ./
RUN npm ci --omit=dev

# Copy Prisma schema, migrations, and generated client
COPY --from=builder /workspace/apps/api/prisma ./prisma
COPY --from=builder /workspace/apps/api/prisma.config.ts ./prisma.config.ts
COPY --from=builder /workspace/apps/api/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /workspace/apps/api/node_modules/@prisma/client ./node_modules/@prisma/client

# Copy compiled output & static public folder
COPY --from=builder /workspace/apps/api/dist ./dist
COPY --from=builder /workspace/apps/api/public ./public

RUN chown -R node:node /app
USER node

EXPOSE 5000

HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:5000/api/health || exit 1

CMD ["node", "dist/apps/api/src/main.js"]
