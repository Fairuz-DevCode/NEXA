# syntax=docker/dockerfile:1
# Build context: monorepo root (Streetwear/)

FROM node:22-alpine AS builder

WORKDIR /workspace

# Shared workspace contracts
COPY packages/shared ./packages/shared

# Install Web dependencies
COPY apps/web/package*.json ./apps/web/
WORKDIR /workspace/apps/web
RUN npm ci

# Copy Web source
COPY apps/web ./

# Vite build-time environment variables
ARG VITE_API_BASE_URL=https://streetwear.fairuzirhab.my.id/api
ARG VITE_AWS_S3_URL=
ARG VITE_GOOGLE_CLIENT_ID=

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_AWS_S3_URL=$VITE_AWS_S3_URL
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID

RUN npm run build

# ── Production Nginx Runner ──────────────────────────────────
FROM nginx:1.27-alpine AS runner

COPY infra/nginx/web-container.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /workspace/apps/web/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
