<div align="center">

# NEXA (OMNIMART) — Streetwear & Footwear E-Commerce Platform

**Production-grade Full-Stack E-Commerce Monorepo** built with **NestJS**, **React 19**, **PostgreSQL + PgBouncer**, **Redis**, **Midtrans Core API**, **Biteship Logistics**, **AWS S3**, and **ELK Stack Observability**.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Redis](https://img.shields.io/badge/Redis-Cache-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## Overview

**NEXA (OMNIMART)** is a full-stack streetwear & footwear e-commerce platform engineered with enterprise-ready patterns: ACID-compliant transactional checkout, real-time Midtrans payment integration, automated Biteship courier rate calculation & A6 thermal shipping label generation, multi-branch store management with interactive maps, centralized dark/light theming, and full-stack observability.

---

## Application Preview

### Admin Command Center — Order Fulfillment & Logistics
Real-time order tracking, one-click approval (`Paid → Packing → Shipped`), financial reconciliation, and unified header with live search & notifications.

![Admin Order Management](docs/screenshots/admin-orders.png)

### Automated Biteship Logistics & A6 Thermal Shipping Label
Direct integration with **Biteship API** (`POST /v1/orders`) to generate official waybills and render print-ready **100×150mm A6 thermal labels** with SVG barcodes.

![Biteship Thermal Shipping Label](docs/screenshots/biteship-label.png)

### Voucher, Promo & Drop Campaigns
Manage percentage discounts, fixed-amount vouchers, free-shipping subsidies (`FREESHIP`), usage quotas, and member loyalty rewards.

![Admin Voucher Management](docs/screenshots/admin-vouchers.png)

---

## System Architecture

```mermaid
flowchart LR
    Client["React 19 SPA (Vite + Tailwind v4)"] -->|HTTPS / REST| Nginx["Nginx Reverse Proxy"]
    Nginx --> API["NestJS 11 API (apps/api)"]
    API --> PgBouncer["PgBouncer Pool"] --> PG[("PostgreSQL 16")]
    API --> Redis[("Redis Cache & Rate Limit")]
    API --> S3["AWS S3 Object Storage"]
    API --> Midtrans["Midtrans Core API"]
    API --> Biteship["Biteship Logistics API"]
    API -->|Structured JSON Logs| Filebeat["Filebeat"] --> ES["Elasticsearch"] --> Kibana["Kibana Dashboard"]
```

---

## Key Features

### Customer Storefront (`apps/web`)
- **Catalog & Discovery:** Category & tag filtering, live search, sorting, studio-framed product cards, and responsive dark/light mode.
- **Product Detail:** Live per-size stock indicator (`Stok tersedia` / `Stok terbatas` / `Stok habis`), disabled out-of-stock variants, reviews, and wishlist sync.
- **Cart & ACID Checkout:** Transactional stock reservation (`prisma.$transaction`), voucher & free-shipping subsidy (`FREESHIP`), loyalty points redemption, and interactive Leaflet map address picker with reverse geocoding.
- **Midtrans Core API Payments:** Virtual Account (BCA, BNI, BRI, Mandiri, Permata), QRIS, GoPay, ShopeePay, and live payment status synchronization with direct **"Bayar Sekarang"** resume flow for pending orders.
- **User Account Center:** Profile & avatar upload (AWS S3), multi-address book, order history & detail modal, voucher wallet, wishlist, 2FA (TOTP) security, and active session management.

### Admin Command Center (`apps/web` + `apps/api`)
- **Real-Time Analytics:** Revenue, orders, category breakdown, and top-selling products with interactive Recharts visualizations.
- **Order & Fulfillment Workflow:** Status lifecycle (`Pending → Paid → Packing → Shipped → Completed / Cancel`) with automatic stock & points refund on cancellation.
- **Biteship Logistics & Thermal Labels:** Live courier rate calculation (JNE, SiCepat, J&T, AnterAja), automated Biteship order booking, and one-click A6 thermal shipping label printing.
- **Financial Reconciliation:** Gross inflow, courier obligation, promo/subsidy expense, and net store revenue breakdown per order.
- **Multi-Branch & Catalog Management:** Product & variant CRUD, voucher campaigns, customer directory, and multi-branch store settings with Leaflet maps.

### Security, Reliability & Observability
- **Authentication & Authorization:** JWT + Refresh Token rotation, Google OAuth2, 2FA (Google Authenticator TOTP), and Role-Based Access Control (`admin`, `customer`).
- **Protection:** Helmet, CORS policy, Redis-backed rate limiting, DTO validation (`class-validator`), and automated secret scanning.
- **Observability:** Structured JSON access/error logs shipped via **Filebeat** to **Elasticsearch** and visualized in **Kibana**.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | NestJS 11, TypeScript, Prisma ORM, PostgreSQL 16, PgBouncer, Redis (`ioredis`) |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Hook Form, Zod, Recharts, Leaflet, Lucide |
| **Integrations** | Midtrans Core API (Payment & Webhook), Biteship API (Rates & Waybill), AWS S3 (Media), Google OAuth2 |
| **Testing & QA** | Jest (Unit/Integration/Security), Vitest, Playwright (E2E), k6 (Load & Flash-Sale Spike), Oxlint |
| **DevOps & Infra** | Docker & Docker Compose, Nginx, Kubernetes (`infra/k8s`), ELK Stack, GitHub Actions CI/CD (EC2) |

---

## Monorepo Structure

```text
.
├── apps/
│   ├── api/                 # NestJS 11 REST API (Prisma, Redis, Midtrans, Biteship, S3)
│   ├── web/                 # React 19 Storefront & Admin Dashboard (5-layer feature architecture)
│   └── e2e/                 # Playwright End-to-End Test Suite
├── packages/
│   └── shared/              # Shared TypeScript types, DTOs, and constants
├── infra/
│   ├── k8s/                 # Kubernetes deployment & service manifests
│   ├── nginx/               # Reverse proxy & TLS routing configuration
│   └── logging/             # ELK Stack (Elasticsearch, Filebeat, Kibana)
├── docs/
│   ├── screenshots/         # Portfolio UI screenshots
│   ├── api/                 # Endpoint specifications
│   ├── architecture/        # Distributed systems & resilience guides
│   ├── database/            # ACID, pooling, indexing, & scaling docs
│   ├── security/            # Auth, RBAC, XSS/CSRF, & rate-limiting docs
│   └── testing/             # Functional, security, & load testing docs
├── docker-compose.yml       # Local full-stack orchestration
└── docker-compose.prod.yml  # Production deployment stack
```

---

## Quick Start

### 1. Clone Repository
```bash
git clone https://github.com/Fairuz-DevCode/OMNIMART.git
cd OMNIMART
npm install
```

### 2. Configure Environment Variables
Copy and configure `apps/api/.env` (PostgreSQL, Redis, JWT secrets, Midtrans Sandbox keys, Biteship API key, AWS S3 credentials) and `apps/web/.env`.

### 3. Run Full-Stack Infrastructure with Docker Compose
Starts PostgreSQL, PgBouncer, Redis, NestJS Backend, Elasticsearch, and Kibana:
```bash
PORT=5001 PGBOUNCER_PORT=6432 docker compose --env-file apps/api/.env up -d --build
```

### 4. Push Schema & Seed Database
```bash
cd apps/api
npx prisma db push
npm run seed
```

### 5. Run Web Frontend (Development)
```bash
cd apps/web
npm run dev
```
- **Storefront & Admin:** `http://localhost:5173`
- **Backend API:** `http://localhost:5001/api`
- **Kibana Logs:** `http://localhost:5601`

---

## Testing & Quality Assurance

```bash
# Backend (apps/api)
npm test                 # Unit & Integration tests (Jest)
npm run test:security    # Security audit tests
npm run test:perf        # Performance & latency benchmarks
npm run test:k6:load     # k6 load testing
npm run test:k6:spike    # k6 flash-sale spike testing

# Frontend (apps/web)
npm test                 # Component & unit tests (Vitest)
npm run type-check       # TypeScript strict check
npm run lint             # Oxlint

# End-to-End (apps/e2e)
npx playwright test      # Full browser E2E flows
```

---

## Engineering Documentation

This repository includes an extensive engineering knowledge base in [`docs/`](docs/README.md) covering:
- **Database Engineering:** ACID transactions, connection pooling (PgBouncer), deadlock prevention, N+1 query elimination, and PITR backups.
- **System Architecture:** Idempotency, distributed transactions, timeouts, exponential backoff, and caching invalidation.
- **Security Hardening:** JWT lifecycle, RBAC, 2FA/TOTP, OAuth2, rate limiting, and secret management.

---

<div align="center">
  Built by <a href="https://github.com/Fairuz-DevCode">Fairuz</a>
</div>
