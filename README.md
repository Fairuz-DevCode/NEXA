# NEXA (OMNIMART) — Streetwear & Fashion E-Commerce Platform

Platform e-commerce fullstack berarsitektur **production-grade** untuk brand streetwear & fashion, dilengkapi storefront pelanggan, admin command center real-time, keamanan berlapis, observability (ELK Stack), connection pooling, object storage AWS S3, serta suite pengujian fungsional, keamanan, dan load testing (k6 & Playwright).

---

## 🏗️ Arsitektur & Tech Stack

### Backend (`backend/`)
- **Runtime & Framework:** Node.js, Express 5, TypeScript
- **Database & Scaling:** PostgreSQL + Prisma ORM + **PgBouncer** connection pooling + `@prisma/extension-read-replicas`
- **Caching & Rate Limiting:** Redis (`ioredis`), `express-rate-limit`, `express-slow-down`
- **Keamanan:** JWT + Refresh Token, Google OAuth2 (`google-auth-library`), 2FA (TOTP), Role-Based Access Control (Admin & Customer), Helmet, HPP, CORS, serta secret scanner (`scan:secrets`)
- **Integrasi Eksternal:** Midtrans Snap Payment Gateway (webhook verification) & **AWS S3** Object Storage

### Frontend (`frontend/`)
- **Core:** React 19, TypeScript, Vite 8, Tailwind CSS v4
- **UI & Visualisasi:** Recharts (analytics & sparkline), Leaflet (peta cabang toko), Lucide Icons
- **Form & Validasi:** React Hook Form + Zod
- **Quality:** Vitest, TypeScript (`tsc --noEmit`), Oxlint

### Infrastruktur & Observability (`infra/` & `docker-compose.yml`)
- **Container Orchestration:** Docker Compose (`db`, `pgbouncer`, `backend`, `redis`, `elasticsearch`, `filebeat`, `kibana`)
- **Kubernetes & Reverse Proxy:** Konfigurasi `infra/k8s/` dan `infra/nginx/`
- **Logging & Monitoring:** ELK Stack (`Elasticsearch`, `Filebeat`, `Kibana`) di `infra/logging/`

---

## 📁 Struktur Direktori

```text
.
├── backend/              # RESTful API Service (Express 5, Prisma, Redis, Midtrans, S3)
├── frontend/             # Web Storefront & Admin Dashboard (React 19, Vite, Tailwind v4)
├── e2e/                  # End-to-End Testing (Playwright)
├── infra/
│   ├── k8s/              # Kubernetes deployment & service manifests
│   ├── nginx/            # Reverse proxy & routing configuration
│   └── logging/          # ELK Stack (Elasticsearch, Filebeat, Kibana)
├── docs/                 # Dokumentasi API, arsitektur, & database schema
├── img/                  # Asset dokumentasi & banner
├── docker-compose.yml    # Orkestrasi full-stack (DB, PgBouncer, Redis, Backend, ELK)
└── playwright.config.ts  # Konfigurasi E2E testing
```

---

## 🚀 Memulai (Quick Start)

### 1. Clone Repository
```bash
git clone https://github.com/Fairuz-DevCode/OMNIMART.git
cd OMNIMART
```

### 2. Jalankan Infrastruktur dengan Docker Compose
Menjalankan PostgreSQL, PgBouncer, Redis, Backend, dan ELK Stack:
```bash
docker-compose up -d
```

### 3. Setup Backend (Mode Development)
```bash
cd backend
npm install
npx prisma db push
npm run seed
npm run dev
```

### 4. Setup Frontend
```bash
cd ../frontend
npm install
npm run dev
```

---

## 🧪 Testing & Quality Assurance

Proyek ini memiliki cakupan pengujian yang komprehensif di setiap layer:

### Backend (`backend/`)
- **Unit & Integration:** `npm test` (`test:unit`, `test:integration`)
- **Security Audit Tests:** `npm run test:security`
- **Performance & Latency Benchmark:** `npm run test:perf`
- **Load & Flash-Sale Spike Testing (k6):**
  - `npm run test:k6:load`
  - `npm run test:k6:spike`
- **Maintenance Scripts:** `npm run db:backup`, `npm run db:reindex`, `npm run scan:secrets`

### Frontend (`frontend/`)
- **Unit & Component Tests:** `npm test` (Vitest)
- **Type Check:** `npm run type-check`
- **Linter:** `npm run lint` (Oxlint)

### End-to-End (Root)
- **Playwright E2E:** `npx playwright test`

---

## 🛡️ Fitur Utama

- **Storefront Modern:** Katalog produk dengan filter kategori, pencarian, varian ukuran/warna, keranjang belanja, checkout, dan tracking resi pengiriman.
- **Admin Command Center:** Dashboard analytics real-time (revenue, orders, category breakdown, top products), manajemen produk, pesanan, pelanggan, voucher/diskon, multi-cabang toko (dengan peta Leaflet), serta audit logs & ekspor CSV.
- **Transaksi ACID & Anti-Race Condition:** Alur checkout menggunakan `prisma.$transaction` untuk menjaga konsistensi stok varian dan kuota voucher.
- **Keamanan & Autentikasi Lengkap:** Login email/password, Google OAuth2, 2FA Google Authenticator, manajemen sesi aktif, serta proteksi rate-limiting berbasis Redis.
