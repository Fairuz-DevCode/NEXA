# Product Requirements Document (PRD)
## NEXA Streetwear & Footwear E-Commerce Platform
**Target Platforms**: Web Storefront (React 18/19 + Vite + Tailwind CSS) & Mobile App (Flutter for iOS & Android)  
**Backend**: Node.js 22 LTS, Express (TypeScript), Prisma ORM, PostgreSQL 16, Redis 7, Midtrans Snap  
**Infrastructure**: Docker Multi-Stage, Nginx Reverse Proxy (TLS 1.3), GitHub Actions CI/CD, Kubernetes HPA  
**Document Status**: Production-Ready Architectural & Product Specification (v2.0 - Fully Synchronized with Technical Docs Hub)

---

## 1. Executive Summary

### Problem Statement
Pasar *streetwear* dan *sneakers* di Indonesia berkembang sangat pesat, namun calon pembeli dan pelaku usaha sering menghadapi hambatan fundamental dalam ekosistem belanja digital:
1. **Pengalaman Belanja Terfragmentasi & Rentan Overselling:** Banyak platform e-commerce UMKM/lokal mengalami *overselling* (stok minus) saat peluncuran produk terbatas (*flash drop*), serta sering terjadi *deadlock* basis data saat banyak pengguna melakukan checkout bersamaan.
2. **Minimnya Konsultasi Ukuran & Asistensi Real-Time:** Pembeli sepatu online menghadapi keraguan tinggi terkait kesesuaian ukuran (*sizing mismatch*), yang berakibat pada tingginya rasio retur barang, sementara staf Customer Service (CS) manual lambat merespons pertanyaan di luar jam operasional.
3. **Celah Keamanan & Kerapuhan Transaksi:** Sistem e-commerce konvensional kerap rentan terhadap serangan brute-force, kebocoran data sesi (*broken authentication*), serangan BOLA/IDOR pada faktur pesanan, serta *double-charge* akibat ketiadaan mekanisme *idempotency* pada gateway pembayaran.

### Proposed Solution
**NEXA Streetwear** menghadirkan platform e-commerce *omnichannel* (Web Storefront & Mobile App) dengan standar rekayasa kelas produksi (*Mid-to-High Production Grade*):
- **Arsitektur Transaksional Tangguh:** Mengimplementasikan PostgreSQL dengan kepatuhan ACID penuh, *atomic conditional decrements*, pengurutan kunci (*consistent lock ordering*) berperedam *exponential backoff jitter*, dan proteksi idempotensi transaksi via Redis.
- **Asisten Cerdas Hybrid AI & Live CS:** Mengintegrasikan *floating chat widget* cerdas dengan Level 1 AI Stylist (pengecekan resi otomatis, rekomendasi ukuran kaki presisi, dan pencarian produk typo-tolerant) serta Level 2 *human-handoff* ke dashboard staf toko atau WhatsApp.
- **Keamanan Berlapis (Defense-in-Depth):** Dual-token JWT (Access Token 15 menit + Refresh Token di Cookie HttpOnly `SameSite=Strict`), Two-Factor Authentication (TOTP Google Authenticator & Email OTP fallback), proteksi CSRF Double-Submit Cookie, pembatasan laju 3-tier, serta audit logging tersensor otomatis.
- **Performa Ekstrem & Efisiensi Biaya:** Pola *Cache-Aside* Redis berkecepatan sub-milidetik dengan invalidasi *stale cache* otomatis, payload streaming, dan kontainerisasi multi-stage Node.js 22 Alpine (<180MB) yang siap beroperasi optimal bahkan pada VPS hemat sumber daya (1-2 vCPU / 2GB RAM).

### Success Criteria (Measurable KPIs)
1. **Chatbot Resolution Rate**: $\ge 70\%$ pertanyaan umum (FAQ, status resi kurir, panduan ukuran sepatu) terselesaikan langsung oleh AI tanpa eskalasi ke agen manusia.
2. **Checkout Conversion & Success Rate**: Rasio checkout berhasil $\ge 98.5\%$ dengan 0% insiden overselling/stok minus saat lonjakan *flash drops*.
3. **P95 Latency Performance**: API Response time $P95 \le 120\text{ ms}$ untuk kueri katalog produk ter-cache Redis ($<5\text{ ms}$ cache HIT) dan $P95 \le 250\text{ ms}$ untuk transaksi checkout ACID & webhook Midtrans.
4. **Keamanan & Kepatuhan OWASP**: 0 temuan kerentanan kritis (BOLA, SQLi, XSS, CSRF, Mass Assignment) terverifikasi melalui Automated Security Testing Suite.
5. **Skor Web Vitals & Klien**: Skor Google Lighthouse $\ge 95$ pada Performance, Accessibility, dan Best Practices di Web Storefront; konsisten 60 FPS pada aplikasi mobile Flutter.

---

## 2. User Experience & Functionality

### User Personas
* **Persona A: Reza (24, Streetwear Enthusiast & Sneakerhead)**  
  *Karakter*: Memburu koleksi drop sneakers langka, peka terhadap detail visual dan varian ukuran EU, menginginkan proses checkout instan dalam hitungan detik via QRIS / GoPay di ponsel tanpa kendala double payment.
* **Persona B: Sarah (29, Urban Professional & Casual Shopper)**  
  *Karakter*: Membeli sneakers kasual atau sepatu formal, sering ragu mengenai konversi ukuran kaki (cm ke EU), membutuhkan kejelasan biaya kirim dari berbagai ekspedisi, dan mengandalkan ulasan pembeli terverifikasi sebelum memutuskan beli.
* **Persona C: Hendra (35, Nexa Store Admin & Operations Lead)**  
  *Karakter*: Mengelola katalog produk, stok varian ukuran, memantau pesanan masuk secara real-time, menginput nomor resi ekspedisi, dan menerima tiket limpahan (*handoff*) komplain dari AI bot.

---

### User Stories & Acceptance Criteria

#### Modul 1: Discovery, Catalog & Fuzzy Search (Landing Page & Shop)
* **User Story**: Sebagai pembeli, saya ingin menjelajahi katalog pakaian dan sepatu dengan filter varian, pengurutan harga, serta pencarian toleran salah ketik (*typo-tolerant*) agar saya menemukan produk dengan cepat.
* **Acceptance Criteria**:
  - Halaman katalog mendukung filter kategori dinamis, gender (`men`, `women`, `unisex`, `kids`), rentang harga (`min_price`, `max_price`), dan varian ukuran.
  - Pencarian menggunakan mesin Full-Text Search PostgreSQL Trigram (`pg_trgm`) dengan indeks GIN, mampu menemukan produk meskipun user salah ketik 1-2 karakter (misal: "snekers" $\to$ "sneakers").
  - Respons listing katalog ter-cache di Redis dengan header `X-Cache: HIT/MISS` dan menerapkan *Keyset Cursor Pagination* (`next_cursor`) untuk infinite scroll yang efisien.
  - Detail produk menampilkan galeri gambar WebP terkompresi, deskripsi, harga, rekap rating bintang, ulasan pembeli, serta ketersediaan stok tiap ukuran secara dinamis.

#### Modul 2: Cart, Wishlist & Varian Ukuran
* **User Story**: Sebagai pembeli, saya ingin menyimpan produk favorit ke wishlist dan menambahkan varian ukuran sepatu ke keranjang belanja dengan feedback visual instan.
* **Acceptance Criteria**:
  - Pengguna dapat melakukan toggle wishlist (`POST /api/wishlist/toggle`) dengan penyimpanan atomik per akun (`user_id`, `product_id`).
  - Penambahan ke keranjang (`POST /api/cart/items`) memvalidasi keberadaan `product_variant_id` aktif dan kuantitas $>0$.
  - Drawer keranjang belanja (*slide-over sheet*) memperbarui total belanja secara otomatis tanpa me-refresh halaman.
  - Varian produk dengan stok 0 ditandai secara visual (*disabled state*) dan tidak dapat ditambahkan ke keranjang.

#### Modul 3: Checkout, Ongkir & Transaksi Idempoten
* **User Story**: Sebagai pembeli, saya ingin menyelesaikan pemesanan dengan alamat pengiriman, kalkulasi ongkos kirim resmi, dan jaminan pembayaran tidak terpotong dua kali jika koneksi terganggu.
* **Acceptance Criteria**:
  - Kalkulasi ongkir (`POST /api/shippings/calculate`) menghitung total berat barang dalam satuan gram dan mendukung kurir domestik terkemuka (JNE, TIKI, POS).
  - Checkout (`POST /api/orders/checkout`) mewajibkan header `Idempotency-Key: <UUID>`. Jika request dengan UUID yang sama dikirim berulang, sistem mengembalikan data pesanan yang sama tanpa memotong stok ulang (`X-Idempotent-Replay: true`).
  - Pengurangan stok varian sepatu dieksekusi secara atomik dalam transaksi ACID Prisma (`prisma.$transaction`) dengan pengurutan ID varian secara ascending (*consistent lock ordering*) untuk mencegah deadlock.

#### Modul 4: Integrasi Pembayaran Midtrans Snap & Webhook
* **User Story**: Sebagai pembeli, saya ingin membayar pesanan secara instan menggunakan QRIS, Virtual Account bank, atau E-Wallet dalam mata uang IDR.
* **Acceptance Criteria**:
  - Backend menerbitkan Midtrans Snap Token (`POST /api/payments/snap-token`) dan membuka modal pembayaran aman di Web atau in-app sheet di Flutter.
  - Endpoint webhook Midtrans (`POST /api/payments/midtrans/webhook`) memverifikasi hash signature `SHA512(order_id + status_code + gross_amount + ServerKey)` sebelum melakukan mutasi data.
  - Perubahan status dari `pending` ke `paid` bersifat idempoten: jika notifikasi webhook diterima berulang, transaksi kedua hanya mengembalikan HTTP 200 OK tanpa error atau efek samping.
  - Setelah pembayaran berhasil (*settlement*), stok terkunci permanen dan status pesanan diperbarui menjadi `paid`.

#### Modul 5: Keamanan Autentikasi, 2FA, OAuth2 & Akun Pengguna
* **User Story**: Sebagai pengguna, saya ingin akun saya terlindungi dengan standar keamanan modern termasuk opsi Google Login dan Two-Factor Authentication.
* **Acceptance Criteria**:
  - Autentikasi menggunakan arsitektur dual-token: Access Token JWT (umur 15 menit) disimpan di memori klien, dan Refresh Token (umur 7 hari) disimpan dalam cookie browser `HttpOnly`, `Secure`, `SameSite=Strict`.
  - Mendukung Google OAuth 2.0 Single Sign-On (SSO) dengan verifikasi token ID Google via library resmi `google-auth-library`.
  - Pengguna/Admin dapat mengaktifkan 2FA berbasis TOTP (RFC 6238) via aplikasi seperti Google Authenticator, serta fallback kode 6-digit via Email OTP.
  - Pengguna dapat mengelola profil, mengganti kata sandi dengan verifikasi kata sandi lama, serta mengelola buku alamat (*Address Book*) dengan penanda alamat utama (`is_primary`).
  - Menerapkan pembatasan hak akses ketat (RBAC): pembeli biasa hanya bisa mengakses data miliknya sendiri (Anti-BOLA/IDOR).

#### Modul 6: Admin Dashboard & Manajemen Operasional
* **User Story**: Sebagai admin toko, saya ingin mengelola produk, memantau daftar transaksi seluruh toko, mengupdate status pengiriman beserta resi, dan melihat log aktivitas.
* **Acceptance Criteria**:
  - Admin dapat membuat dan memperbarui produk (`POST/PATCH /api/products`) dengan upload gambar langsung terkonversi otomatis ke format WebP via Sharp engine.
  - Penghapusan produk menerapkan *Pure Soft Delete* (`deleted_at`), sehingga histori pesanan lama dan laporan keuangan tetap utuh.
  - Admin dapat memperbarui nomor resi pengiriman (`PATCH /api/admin/shippings/:orderId/tracking`) dan mengubah status order (`paid` $\to$ `shipped` $\to$ `completed`).
  - Seluruh mutasi administratif dan login tercatat pada tabel `audit_logs` dengan penghapusan otomatis field sensitif (*auto-redaction*).

---

### Non-Goals (Scope Boundary)
* ❌ **Bukan Multi-vendor Marketplace**: Platform beroperasi eksklusif untuk merek tunggal *Nexa Direct-to-Consumer (D2C)*. Tidak ada fitur registrasi merchant/toko independen pihak ketiga.
* ❌ **Bukan Full AR Virtual Try-On (v1.x/v2.0)**: Fitur Augmented Reality memproyeksikan sepatu ke kaki secara 3D live camera berada di luar cakupan rilis ini (dialokasikan untuk Future Research v3.0).
* ❌ **Bukan Transaksi Kripto / Multi-Mata Uang Asing**: Seluruh transaksi keuangan dikunci mutlak dalam Rupiah (IDR) melalui payment gateway Midtrans berlisensi Bank Indonesia.
* ❌ **Bukan Distributed Multi-Region Database Sharding**: Database menggunakan arsitektur PostgreSQL Single-Primary berindeks optimal dengan PgBouncer pooler. Sharding multi-kluster Citus ditunda hingga volume transaksi melampaui 50.000 order/hari.

---

## 3. AI System Requirements (AI Stylist & Hybrid Support)

### Arsitektur Alur Kerja AI Chatbot
```
[Pelanggan Bertanya via Floating Chat Widget]
                       │
                       ▼
             [Nexa Chat API Gateway]
                       │
     ┌─────────────────┴─────────────────┐
     ▼                                   ▼
[Intent: Operasional / FAQ]    [Intent: Eskalasi / Komplain Berat]
     │                                   │
     ▼                                   ▼
[LLM Function Calling Engine]   [Human Handoff Trigger]
 ├── Tool 1: check_order_status          ├── Kirim Notifikasi ke Admin Dashboard
 ├── Tool 2: recommend_shoe_size         └── Fallback Direct Link ke WhatsApp CS
 └── Tool 3: search_catalog_fuzzy
     │
     ▼
[Verifikasi Data dari DB / Redis]
     │
     ▼
[LLM Generates Grounded Answer]
```

### Spesifikasi Tool Calling AI
Model AI (Gemini 1.5 / OpenAI GPT-4o-mini) terhubung dengan perkakas terverifikasi (*Strict JSON Schema*):

1. **`check_order_status`**:
   - *Parameter*: `order_number: string` (contoh: `"ORD-202611-0012"`)
   - *Aksi*: Membaca tabel `orders` dan `shippings` internal melalui API terproteksi.
   - *Output*: Status pesanan (`pending`, `paid`, `shipped`, `completed`), nama kurir, dan nomor resi (*AWB*).
2. **`recommend_shoe_size`**:
   - *Parameter*: `foot_length_cm: number` (e.g. `26.5`), `shoe_type: string` (`"sneaker"`, `"boots"`, `"formal"`)
   - *Aksi*: Memetakan ukuran metrik ke standar EU shoe sizing dengan kompensasi ketebalan kaos kaki (+0.5 cm untuk boots).
   - *Output*: Ukuran rekomendasi (contoh: `EU 42`) beserta tips fitting (*snug* vs *relaxed fit*).
3. **`search_catalog_fuzzy`**:
   - *Parameter*: `query: string`, `category?: string`, `max_price?: number`
   - *Aksi*: Mengeksekusi kueri Trigram PostgreSQL GIN Index untuk menemukan hingga 3 produk paling relevan.
   - *Output*: Mini card JSON (ID, nama produk, slug, harga IDR, URL gambar WebP, status stok).

### Guardrails, Evaluasi & Mitigasi Halusinasi
- **Zero Hallucination on Pricing & Stock**: AI diinstruksikan melalui *system prompt* untuk tidak pernah mengarang kupon diskon, memodifikasi harga, atau menjanjikan stok barang tanpa konfirmasi dari tool DB (`Hallucination Rate < 0.5%`).
- **Prompt Injection Defense**: Sanitasi input teks pelanggan dari karakter kontrol dan instruksi override sebelum diteruskan ke model LLM.
- **Fail-Safe Handoff Protocol**: Jika pengguna menyatakan ketidakpuasan ("kecewa", "retur dana", "barang cacat", "hubungi admin") atau jika AI mengalami ketidakpastian 2 putaran chat berturut-turut, sistem otomatis memunculkan tombol CTA bantuan staf manusia.

---

## 4. Technical Specifications & System Architecture

### High-Level System Architecture Diagram
```
                              ┌─────────────────────────────────────────────────────────┐
                              │                        CLIENTS                          │
                              │  - Web: React 18/19 + Vite + Tailwind CSS               │
                              │  - Mobile: Flutter App (iOS & Android)                  │
                              └────────────────────────────┬────────────────────────────┘
                                                           │ HTTPS (TLS 1.3) / WSS
                                                           ▼
                              ┌─────────────────────────────────────────────────────────┐
                              │           NGINX REVERSE PROXY & EDGE GATEWAY            │
                              │  - SSL Termination & HSTS Preload                       │
                              │  - Anti-Slowloris Timeouts (headersTimeout: 20s)        │
                              │  - Zero-Copy Static Assets Serving (/uploads WebP)      │
                              └────────────────────────────┬────────────────────────────┘
                                                           │ HTTP / Keep-Alive (65s)
                                                           ▼
                              ┌─────────────────────────────────────────────────────────┐
                              │              NODE.JS 22 EXPRESS API GATEWAY             │
                              │  - Helmet Security Headers & CORS Regex Origin Defense  │
                              │  - 3-Tier Rate Limiting (SpeedLimiter, API, Strict Auth)│
                              │  - Double-Submit CSRF & Idempotency Middleware          │
                              │  - JWT & 2FA / TOTP Authentication Service              │
                              │  - Async File-Streaming Telemetry & Audit Redaction     │
                              └─────────────┬─────────────────────────────┬─────────────┘
                                            │                             │
                     ┌──────────────────────┴──────┐        ┌─────────────┴─────────────┐
                     ▼                             ▼        ▼                           ▼
        ┌─────────────────────────┐  ┌──────────────────┐ ┌────────────────┐ ┌───────────────────┐
        │  PgBouncer (Port 6432)  │  │  REDIS 7 CLUSTER │ │ MIDTRANS SNAP  │ │  HYBRID AI ENGINE │
        │  - Transaction Pooling  │  │  - Cache-Aside   │ │ - Snap Token   │ │  - Function Call  │
        │  - Max Conn: 200 client │  │  - Rate Counters │ │ - Webhook HMAC │ │  - Knowledge Base │
        └────────────┬────────────┘  │  - Idempotency   │ │   Verification │ └───────────────────┘
                     │               │  - Token Blacklist └────────────────┘
                     ▼               └──────────────────┘
        ┌─────────────────────────┐
        │  POSTGRESQL 16 DATABASE │
        │  - ACID Transactions    │
        │  - B-Tree & GIN Indexes │
        │  - CHECK Constraints    │
        │  - Soft Delete Paradigm │
        └─────────────────────────┘
```

---

### Database Architecture & Data Integrity Standards
Struktur basis data dikelola via **Prisma ORM** dengan kontrol versi migrasi otomatis di `prisma/migrations`:

| Nama Tabel | Fungsi Utama | Strategi Integritas & Indeks Kritis |
|:---|:---|:---|
| `users` | Akun pengguna, admin, dan kredensial autentikasi | `email` UNIQUE, `google_id` UNIQUE, `is_two_factor_enabled`, `two_factor_secret` |
| `refresh_tokens` | Penyimpanan token sesi rotasi 7 hari | Foreign Key ke `users` (Cascade Delete), indeks pada `[user_id]` dan `[token]` |
| `addresses` | Buku alamat pengiriman pelanggan | Relasi ke `users`, indeks pada `[user_id]` dan `[deleted_at]`, soft-delete |
| `categories` | Hierarki kategori pakaian & sepatu | `slug` UNIQUE, `parent_id` (SetNull onDelete) dengan query Recursive CTE |
| `products` | Master katalog produk streetwear | `slug` UNIQUE, `sku` UNIQUE, GIN Trigram index pada `name`, Soft delete `[deleted_at]` |
| `product_variants` | Varian ukuran sepatu & kuantitas stok | Indeks gabungan `[product_id, size]`, CHECK Constraint `CHECK (stock >= 0)` |
| `carts` & `cart_items` | Keranjang belanja sementara | Hard delete saat checkout, relasi cascade delete ke `carts` |
| `orders` | Master transaksi pesanan pelanggan | `order_number` UNIQUE, indeks `[user_id, created_at(Desc)]`, status enum |
| `order_items` | Snapshot barang belanjaan saat checkout | FK ke `orders` (Cascade) dan `products` (Restrict), mencatat harga & size beku |
| `payments` | Histori token snap & status bayar | FK ke `orders`, indeks `[order_id]`, mencatat `transaction_status` Midtrans |
| `shippings` | Ekspedisi pengiriman & nomor resi kurir | FK ke `orders`, indeks pada `[tracking_number]`, enum `shipping_status` |
| `product_reviews` | Rating bintang (1-5) & ulasan pengguna | Indeks `[product_id, created_at(Desc)]`, hanya untuk pesanan `completed` |
| `wishlists` | Daftar produk favorit pelanggan | Unique Compound Index `@@unique([user_id, product_id])` |
| `audit_logs` | Jejak forensik keamanan & mutasi admin | Asynchronous dual-tier logging, auto-redaction data sensitif |

#### 4 Benteng Pencegahan Deadlock & Overselling:
1. **Consistent Lock Ordering**: Sebelum melakukan lock, array varian pesanan selalu diurutkan secara ascending berdasarkan ID (`items.sort((a, b) => a.variantId - b.variantId)`).
2. **Atomic Conditional Decrement**: Stok dipotong menggunakan raw condition database:
   ```sql
   UPDATE product_variants SET stock = stock - $qty WHERE id = $variantId AND stock >= $qty;
   ```
3. **Database Kernel Constraint**: Constraint bawaan PostgreSQL `CHECK (stock >= 0)` membatalkan transaksi jika ada anomali memori.
4. **Deadlock Storm Jitter**: Jika terjadi kegagalan konkurensi transient (kode error Prisma `P2034`), helper backoff akan mencoba kembali dengan formula *Full Jitter* acak hingga 3 kali percobaan.

---

### REST API Contracts & Endpoint Specifications
Seluruh endpoint beroperasi di bawah format JSON Envelope standar:

#### Envelope Format:
- **Sukses**: `{"status": "success", "message": "...", "payload": {...}}`
- **Validasi Klien (4xx)**: `{"status": "fail", "message": "...", "errors": [{"field": "...", "message": "..."}]}`
- **Kesalahan Server (5xx)**: `{"status": "error", "message": "Internal Server Error"}` (disertai error masking)

#### Ringkasan Matriks Modul API:
| Modul | Endpoint Utama | Method | Auth & Proteksi | Deskripsi |
|:---|:---|:---:|:---:|:---|
| **Auth** | `/api/auth/register`<br>`/api/auth/login`<br>`/api/auth/refresh-token`<br>`/api/auth/logout`<br>`/api/auth/google`<br>`/api/auth/2fa/verify` | POST | Strict Rate Limit (15/15m)<br>CSRF Double-Submit<br>HttpOnly Cookie | Registrasi, login kredensial, rotasi token, Google SSO, dan validasi TOTP 2FA. |
| **User & Address** | `/api/users/profile`<br>`/api/users/change-password`<br>`/api/users/addresses` | GET / PATCH<br>POST<br>CRUD | JWT Bearer Auth<br>Anti-BOLA/IDOR | Manajemen biodata, ganti kata sandi, dan buku alamat pelanggan. |
| **Products & Cat** | `/api/products`<br>`/api/products/:slug`<br>`/api/categories`<br>`/api/products (Admin)` | GET<br>GET<br>GET<br>POST/PATCH/DEL | Redis Cache-Aside<br>GIN Trigram Search<br>Admin Role Check | Katalog produk ter-cache, detail varian, hierarki kategori, dan CRUD admin WebP. |
| **Cart & Wishlist** | `/api/cart`<br>`/api/cart/items`<br>`/api/cart/items/:id`<br>`/api/wishlist/toggle` | GET<br>POST<br>PATCH/DEL<br>POST | JWT Bearer Auth | Pengelolaan keranjang belanja pelanggan dan bookmark produk favorit. |
| **Orders & Checkout** | `/api/orders/checkout`<br>`/api/orders`<br>`/api/orders/:id`<br>`/api/orders/:id/cancel` | POST<br>GET<br>GET<br>POST | `Idempotency-Key`<br>ACID Transaction<br>Ownership Check | Checkout atomik, riwayat transaksi, pembatalan pesanan & restorasi stok. |
| **Payment & Ship** | `/api/payments/snap-token`<br>`/api/payments/midtrans/webhook`<br>`/api/shippings/calculate`<br>`/api/admin/shippings/:id/tracking` | POST<br>POST<br>POST<br>PATCH | HMAC SHA512 Signature<br>Idempotent Replay<br>Admin Role Check | Pembuatan Snap Token, verifikasi webhook Midtrans, hitung tarif ongkir, dan input resi AWB. |
| **Review & Health** | `/api/reviews/product/:id`<br>`/api/reviews`<br>`/api/health` | GET<br>POST<br>GET | Verified Purchase Only<br>Deep Probing (DB & Redis) | Ulasan bintang produk dan pemantauan kesehatan kluster oleh load balancer. |

---

### Security & Hardening Architecture (OWASP Top 10)
Platform mengimplementasikan 17 pilar keamanan *Defense-in-Depth*:
1. **SQLi Defense**: 100% Parameterized queries via Prisma AST dan validasi skema input Zod fail-fast.
2. **Secrets Management**: Validasi variabel lingkungan via Zod pada fase bootstrap aplikasi; enkripsi token cadangan via `AES-256-GCM` (`CryptoVault`).
3. **Dual-Token Lifecycle**: Access token berumur pendek (15 menit) + Refresh token (7 hari) berotasi di cookie `HttpOnly`, `Secure`, `SameSite=Strict`.
4. **CORS Defense**: Whitelist domain berbasis regex yang peka terhadap environment (menolak `localhost` pada produksi) dengan HTTP 403 Forbidden.
5. **Transport Security (SSL/TLS)**: TLS 1.3 wajib, Nginx HTTPS 301 redirection, dan Helmet HSTS Preload selama 1 tahun (`maxAge: 31536000`).
6. **3-Tier Traffic Rate Limiting**:
   - *Tier 1 (Speed Limiter)*: Menambahkan delay bertahap saat request melebihi 100 req/15 min.
   - *Tier 2 (Global API Limit)*: Memblokir request melebihi 150 req/15 min via Redis counter.
   - *Tier 3 (Strict Auth Limit)*: Membatasi endpoint login/register maksimal 15 percobaan per 15 menit untuk membasmi brute-force.
7. **RBAC & Anti-BOLA/IDOR**: Verifikasi kepemilikan mutlak di lapisan *service* (`order.user_id === authenticatedUser.id`), serta isolasi rute admin via `adminMiddleware`.
8. **XSS & Content Security**: React automatic JSX escaping, isolasi cookie HttpOnly, penolakan upload file SVG (mencegah stored XSS), dan sanitasi header.
9. **CSRF Defense**: *Double-Submit Cookie Pattern* dengan pencocokan aman berbasis `crypto.timingSafeEqual` untuk mencegah serangan timing attacks.
10. **Anti-DDoS & Slowloris**: Penutupan soket TCP lambat via `headersTimeout = 20000ms`, `keepAliveTimeout = 65000ms`, dan batas waktu eksekusi global Express 15 detik.
11. **Audit Logging & Telemetry**: Dual-tier write (tabel PostgreSQL `audit_logs` dan berkas warm `.jsonl`) dengan *auto-redaction* rekursif terhadap password, token, dan CVV/nomor kartu kredit.

---

### Performance, Resilience & Distributed Strategy
- **Redis Cache-Aside Pattern**: Katalog produk dan kategori disimpan di Redis dengan TTL 1 jam. Saat terjadi pembaruan stok atau data produk, sistem melakukan invalidasi asinkron menggunakan pola non-blocking `scanStream` (tanpa perintah `KEYS *` yang memblokir single-thread Redis).
- **Hierarchical Timeout Budgeting**:
  - Nginx Gateway Timeout: `30 detik`
  - Express Request Timeout: `15 detik`
  - Database Query Timeout: `5 detik`
  - Keep-Alive Socket Reuse: `65 detik` (mencegah *TCP Port Exhaustion* dan soket menumpuk di status `TIME_WAIT`).
- **Memory & Payload Governance**:
  - Batas V8 Heap: `--max-old-space-size=1024` (1GB) untuk mencegah Linux OOM Killer mematikan proses utama secara mendadak.
  - Batas payload Express JSON: dikunci pada `1MB` untuk menolak serangan Denial of Service berbasis payload raksasa.
  - Stream image processing: Kompresi WebP dilakukan via pipeline streaming Sharp berutilisasi CPU rendah.
- **WebSocket & Real-Time Sync**: Saluran WebSocket full-duplex (RFC 6455) terintegrasi dengan Redis Pub/Sub untuk mendistribusikan notifikasi pembayaran lunas dan update stok flash sale secara instan ke ribuan klien aktif.
- **Message Queues (BullMQ)**: Tugas asinkron non-kritis (pengiriman email faktur transaksi, kompresi batch gambar produk, dan laporan audit) dialihkan ke antrean BullMQ berbasis Redis dengan fitur *Dead-Letter Queue (DLQ)*.

---

### Infrastructure, Containerization & DevOps Pipeline
1. **Multi-Stage Dockerfile (Node.js 22 Alpine)**:
   - *Stage 1 (Builder)*: Instalasi dependensi lengkap, kompilasi TypeScript `tsc`, dan generasi Prisma Client.
   - *Stage 2 (Runner)*: Hanya memuat artifact JS hasil *build*, modul produksi, dan binary Prisma engine dengan footprint kontainer akhir $< 180\text{ MB}$.
2. **Docker Compose Production Stack**:
   - Orkestrasi terpadu: PostgreSQL 16 (port 5432), PgBouncer connection pooler (port 6432), Redis 7 Alpine (port 6379), Backend API (port 5000), dan Nginx Edge Server (port 80/443).
3. **CI/CD Automation (GitHub Actions)**:
   - Pipeline otomatis pada setiap `push` dan `pull request`: Typecheck TypeScript ketat $\to$ Linting $\to$ Audit dependensi keamanan $\to$ Migrasi Prisma $\to$ Eksekusi seluruh suite test (Unit, Integration, Security).
4. **Kubernetes (K8s) Production Deployment**:
   - Kluster terorkestrasi dengan Horizontal Pod Autoscaler (HPA) berdasarkan ambang batas utilisasi CPU 70%.
   - Konfigurasi Rolling Update tanpa downtime (`maxUnavailable: 0`, `maxSurge: 1`).
   - Liveness Probe (`/api/health/liveness`) dan Deep Readiness Probe (`/api/health/readiness` mengecek konektivitas DB dan Redis).

---

## 5. Comprehensive Testing Strategy & Quality Assurance

Sistem pengujian mengadopsi struktur pengujian monorepo komprehensif (**Total 94 Tests** di seluruh lapisan):

```
Streetwear | E-commerce Project/
├── e2e/                           <-- Playwright Full-Stack Browser E2E
│   ├── 01-landing-and-catalog.spec.ts
│   ├── 02-auth-journey.spec.ts
│   └── 03-protected-routes.spec.ts
├── frontend/test/                 <-- Vitest + React Testing Library (19 Tests)
│   ├── unit/                      (Utility format imageUrl & validasi skema Zod)
│   └── components/                (Komponen Button, EmptyState di JSDOM)
└── backend/test/                  <-- Node Test Runner + Supertest (75 Tests)
    ├── functional/unit/           (30 tests - Logika bisnis, diskon, berat ekspedisi, JWT, CryptoVault)
    ├── functional/integration/    (30 tests - Integrasi langsung 12 modul API ke DB & Redis)
    └── non-functional/
        ├── security/              (8 tests - SQLi injection attempts, XSS payload, Rate limiter)
        └── performance/           (Latency ping internal PostgreSQL/Redis & Grafana k6 stress script)
```

### Matriks Pengujian & SLA Kualitas:
1. **Frontend Vitest Suite**: Menjamin kestabilan rendering antarmuka, penanganan error state keranjang, format uang Rupiah, dan responsivitas interaksi komponen UI.
2. **Backend Functional Integration Suite**: Memverifikasi siklus hidup lengkap transaksi e-commerce (Registrasi $\to$ Login $\to$ Tambah Keranjang $\to$ Checkout Atomik $\to$ Webhook Midtrans $\to$ Pengurangan Stok) dengan database PostgreSQL dan Redis sesungguhnya (zero mocking pada layer persistensi).
3. **End-to-End Browser Testing (Playwright)**: Memverifikasi pengalaman nyata pelanggan di browser Chromium, Firefox, dan WebKit (alur navigasi landing page, filter produk, registrasi akun baru, proteksi rute halaman profil/admin, hingga modal checkout).
4. **Non-Functional Performance & Load Testing (Grafana k6)**:
   - *Baseline Load Test*: 50 Virtual Users (VUs) konstan selama 5 menit; target throughput $\ge 300\text{ req/sec}$ dengan error rate $<0.1\%$.
   - *Flash Sale Spike Test*: Lonjakan mendadak dari 10 ke 500 VUs dalam 30 detik untuk memverifikasi ketahanan lock stok dan ketiadaan crash OOM pada server.

---

## 6. Design System, Wireframes & User Flow

### Design Tokens
- **Color Palette**:
  - `Primary Accent`: `#1A56DB` (Electric Blue - Aksi utama, CTA Shop Now)
  - `Primary Hover`: `#1E40AF` (Deep Royal Blue)
  - `Background Base`: `#FFFFFF` (Pure White)
  - `Surface Muted`: `#F8FAFC` (Card background & pill badges)
  - `Text Headings`: `#0F172A` (Slate 900 - Kontras tinggi, bold high-street)
  - `Text Body`: `#475569` (Slate 600 - Keterbacaan optimal)
  - `Border Stroke`: `#E2E8F0` (Subtle boundary stroke)
  - `Success / Live Badge`: `#10B981` (Emerald Green - Indikator status stok & bot aktif)
  - `Destructive / Danger`: `#EF4444` (Coral Red - Notifikasi stok habis, batalkan pesanan)
- **Typography**:
  - Headings: `Plus Jakarta Sans`, Weights: 700 (Bold) / 800 (Extra Bold)
  - Body & Numbers: `Inter`, Weights: 400 (Regular) / 500 (Medium) / 600 (Semi Bold)
- **Shape & Elevation**:
  - Card Corner Radius: `16px` (`rounded-2xl`)
  - Button Corner Radius: `9999px` (`rounded-full`) untuk *pill-style high-street aesthetic*
  - Floating Chat Widget Elevation: Shadow `0 20px 25px -5px rgba(26, 86, 219, 0.25)`

---

### Wireframe Specifications by Screen

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ [LOGO: NEXA]      Home   Shop   New Arrivals   Collections     [🔍]  [🤍]  [🛒 2]  [👤] │
├───────────────────────────────────────────────────────────────────────────────────┤
│                                                                                   │
│   Step Into                              ┌────────────────────────────────────┐   │
│   Comfort & Style                        │      [Floating 3D Sneaker Asset]   │   │
│                                          │      High-Resolution WebP Render   │   │
│   Discover our curated drop of           │      Ambient Blue Shadow Glow      │   │
│   high-streetwear footwear.              └────────────────────────────────────┘   │
│                                                                                   │
│   [ Shop Now ➔ ]    [ Explore More ]                                              │
│                                                                                   │
├───────────────────────────────────────────────────────────────────────────────────┤
│  [🚚 Free Delivery >500k]  [🔄 30-Day Returns]  [🔒 100% Secure]  [🎧 24/7 AI Bot]│
├───────────────────────────────────────────────────────────────────────────────────┤
│  Kategori Pilihan                                                   Lihat Semua ➔ │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐  │
│  │  [Sneakers Img] │ │  [Formal Img]   │ │  [Boots Img]    │ │  [Heels Img]    │  │
│  │ Sneakers & Casual│ │ Formal & Derby │ │ Boots & Outdoor │ │ Heels & Flats   │  │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘ └─────────────────┘  │
│                                                                                   │
│  Flash Drops & Rekomendasi Terpopuler                                             │
│  ┌────────────────────────┐ ┌────────────────────────┐ ┌────────────────────────┐ │
│  │ [Product Image]        │ │ [Product Image]        │ │ [Product Image]        │ │
│  │ Nexa Cyber Runner V1   │ │ Urban Shadow Loafer    │ │ Retro High Chukka      │ │
│  │ IDR 1.299.000          │ │ IDR 899.000            │ │ IDR 1.450.000          │ │
│  │ [Quick Add +]          │ │ [Quick Add +]          │ │ [Quick Add +]          │ │
│  └────────────────────────┘ └────────────────────────┘ └────────────────────────┘ │
│                                                                                   │
│                                                                 ┌───────────────┐ │
│                                                                 │ 💬 Nexa Bot   │ │
│                                                                 │ [Online ●]    │ │
│                                                                 └───────────────┘ │
└───────────────────────────────────────────────────────────────────────────────────┘
```

#### Komponen Utama Tampilan:
1. **Sticky Header Navbar**: Identitas brand NEXA, link navigasi aktif, search overlay modal (dengan shortcut keyboard `Ctrl+K`), indikator wishlist, cart counter badge real-time, dan dropdown akun pengguna.
2. **Hero Stage**: Desain asimetris high-street, tipografi skala besar (`text-5xl` s.d. `text-7xl`), dan aset sepatu melayang (*floating 3D render*) berbayangan ambient biru.
3. **Trust Value Bar**: 4 pilar jaminan belanja (Gratis Ongkir, Garansi Retur 30 Hari, Pembayaran Aman Terenkripsi, Dukungan 24/7).
4. **Category Grid**: Kartu visual elevasi halus dengan rasio gambar presisi dan efek hover zoom halus.
5. **Floating Hybrid Chat Drawer**:
   - *Minimized State*: Tombol bulat 60x60px dengan badge status hijau aktif di pojok kanan bawah (`z-index: 50`).
   - *Expanded Modal*: Window obrolan 380x560px berisi header bot cerdas, bubble chat percakapan streaming, pill suggestion cepat (*"Cek Resi Pesanan"*, *"Panduan Ukuran Kaki"*, *"Hubungi Staf CS"*), dan input teks interaktif.

---

### User Flow Diagram
Alur perjalanan lengkap pembeli dari penemuan produk hingga penyelesaian pesanan:

```mermaid
flowchart TD
    A["Mulai: Landing Page Nexa"] --> B{"Eksplorasi Aksi"}
    
    B -->|Pencarian / Katalog| C["Halaman Shop & Filter Varian"]
    B -->|Bantuan / Pertanyaan| D["Buka Floating Chat Widget"]
    
    D --> E["Interaksi dengan AI Stylist"]
    E -->|Cek Resi / Ukuran Terjawab| C
    E -->|Komplain Khusus / Retur Dana| F["Eskalasi ke Live Agent CS / WhatsApp"]
    
    C --> G["Pilih Detail Produk & Varian Ukuran"]
    G --> H{"Stok Tersedia?"}
    H -->|Habis (Out of Stock)| I["Tampilkan Badge Habis & Nonaktifkan Tombol"]
    H -->|Tersedia| J["Tambah ke Keranjang Belanja"]
    
    J --> K["Buka Slide-Over Cart Drawer"]
    K --> L["Klik Lanjut ke Checkout"]
    
    L --> M{"User Sudah Login?"}
    M -->|Belum| N["Modal Login / Registrasi / Google SSO"]
    N --> O["Pilih / Tambah Alamat Pengiriman"]
    M -->|Sudah| O
    
    O --> P["Pilih Layanan Kurir (Hitung Ongkir Otomatis)"]
    P --> Q["Klik Bayar Sekarang (Idempotency Key Diaktifkan)"]
    
    Q --> R["Backend ACID Transaction & Kunci Stok Sementara"]
    R --> S["Buka Midtrans Snap Payment Sheet"]
    
    S --> T{"Hasil Transaksi"}
    T -->|Pembayaran Berhasil / Settlement| U["Webhook Midtrans Memvalidasi Signature"]
    U --> V["Status Order Menjadi PAID & Stok Terkunci Permanen"]
    V --> W["Halaman Konfirmasi Sukses & Penerbitan Resi"]
    
    T -->|Dibatalkan / Kedaluwarsa| X["Batal: Stok Dikembalikan Otomatis"]
    
    W --> Y["Pelacakan Resi Real-Time via Web, Mobile, atau Chatbot"]
```

---

## 7. Bare Minimum vs Enterprise Architecture Alignment & Phased Roadmap

### Klasifikasi Standar Bare Minimum (UMKM/Freelance) vs Standar Mentok (Enterprise)
Mengacu pada dokumen [`docs/STANDAR_MINIMUM_VS_ENTERPRISE.md`](./STANDAR_MINIMUM_VS_ENTERPRISE.md):

| Domain Arsitektur | Bare Minimum (Kesiapan Toko Siap Jual / Freelance) | Standar Mentok (Enterprise Hyperscale > 50.000 order/hari) | Status Nexa Codebase Saat Ini |
|:---|:---|:---|:---:|
| **Database Concurrency** | Transaksi ACID Prisma, atomic decrement `stock >= qty`, pengurutan lock ID. | Distributed Reservation Queue (Redis Redlock), sharding database multi-server Citus. | ✅ **Solid Bare Minimum+** |
| **Pencarian Produk** | PostgreSQL Trigram Inverted Index (`pg_trgm`) GIN index typo-tolerant. | Kluster Elasticsearch / Meilisearch terpisah dengan AI vector semantic search. | ✅ **Solid Bare Minimum** |
| **Keamanan Autentikasi** | Dual-Token JWT (HttpOnly Cookie Strict), sanitasi Zod DTO, Anti-BOLA/IDOR. | Hardware FIDO2/WebAuthn Passkeys, asymmetric EdDSA with JWKS rotation endpoint. | ✅ **Melampaui Standar (+TOTP & OAuth2)** |
| **Proteksi Transaksi** | Midtrans Webhook HMAC SHA512 signature, header `Idempotency-Key` via Redis. | Multi-gateway otomatis dengan AI smart-fallback routing provider. | ✅ **Solid Bare Minimum+** |
| **Infrastruktur & Deploy** | Multi-Stage Dockerfile Node 22 Alpine (<180MB), Nginx TLS 1.3, CI/CD Actions. | Multi-Region Kubernetes Service Mesh (Istio), Global Anycast Cloudflare Magic Transit. | ✅ **Production Container Ready** |
| **Ketahanan Latensi** | Redis Cache-Aside dengan mitigasi stale data otomatis, socket Keep-Alive 65s. | Distributed Edge KV Caching (Cloudflare Workers), CDN dynamic content caching. | ✅ **High Performance (<5ms HIT)** |

---

### Phased Rollout Roadmap

```mermaid
flowchart LR
    P1["Fase 1: MVP Solid Core\n(Q1 2026)\n- Storefront Web & Mobile\n- Auth Dual-Token & 2FA\n- ACID Checkout & Midtrans\n- Rule-based Chatbot"] --> 
    P2["Fase 2: AI Stylist & Scaling\n(Q2 2026)\n- LLM Function Calling Assistant\n- Live CS Handoff Dashboard\n- Push Notification Resi\n- Automated Daily Cloud Backup"] --> 
    P3["Fase 3: Enterprise Scale\n(Q3-Q4 2026)\n- Vector Search (Embedding Gaya)\n- Redis Flash Sale Queue Engine\n- Multi-Warehouse Split Shipping\n- PgBouncer Cluster Autoscale"]
```

#### Deliverables Rinci per Fase:
* **Fase 1 (MVP - Status: SELESAI / CURRENT)**:
  - Web Storefront React 18/19 & Mobile Flutter App.
  - Skema database 14 tabel lengkap dengan migrasi Prisma & seeder 25 produk WebP.
  - Autentikasi lengkap: Register, Login, Refresh Token, Google OAuth2 SSO, 2FA TOTP & Email OTP.
  - Keranjang belanja, kalkulator ongkir dinamis, checkout ber-idempotency, dan Midtrans Snap modal.
  - Floating Chat Widget interaktif Level 1 (FAQ & Tracking Resi).
  - Automated Testing Suite 94 tests (Unit, Integration 12 modul, E2E Playwright, Security OWASP).
* **Fase 2 (v1.1 - Status: NEXT ITERATION)**:
  - Integrasi LLM live streaming (Server-Sent Events) untuk konsultasi gaya pakaian & asisten ukuran.
  - Handoff terpusat ke portal staf admin untuk komplain pengembalian barang (*returns & refunds*).
  - Notifikasi push otomatis ke ponsel pengguna saat nomor resi ekspedisi diperbarui.
  - Pengaktifan cron job otomatis backup database PostgreSQL (`pg_dump` PITR) ke cloud object storage.
* **Fase 3 (v2.0 - Status: ENTERPRISE EXPANSION)**:
  - Pencarian semantik cerdas berbasis vektor (*vector embedding*) untuk pencarian deskriptif (misal: "sepatu gaya santai untuk celana kargo hitam").
  - Pemisahan database read replica (*Read/Write splitting*) jika traffic membaca katalog melebihi 10.000 concurrent viewers.
  - Dukungan multi-gudang (*multi-warehouse fulfillment*) untuk optimasi ongkir terdekat dari lokasi pembeli.

---

### Technical Risks & Architectural Mitigations

| Risiko Teknis | Dampak Potensial | Strategi Mitigasi Teruji di Codebase | Referensi Teknis |
|:---|:---|:---|:---|
| **Stok Minus saat Flash Drop** | Kerugian operasional, komplain pembeli akibat overselling. | Conditional atomic decrement (`stock = stock - qty WHERE stock >= qty`) dan PostgreSQL constraint `CHECK (stock >= 0)`. | [`docs/database/10-deadlock-and-race-condition.md`](./database/10-deadlock-and-race-condition.md) |
| **Deadlock Storm Transaksi** | Server hang atau 500 error saat ribuan user checkout bersamaan. | Pengurutan lock ID varian secara konsisten (`variant_id ASC`) dan *Exponential Backoff with Full Jitter* (Prisma error `P2034`). | [`docs/database/11-database-deadlock-storm.md`](./database/11-database-deadlock-storm.md) |
| **Duplicate Payment Webhook** | Status order termutasi ganda, email terkirim dobel. | Verifikasi idempotensi status: jika pesanan sudah berstatus `paid`, handler webhook langsung mengembalikan `HTTP 200 OK` tanpa mutasi ulang. | [`docs/architecture/05-idempotency.md`](./architecture/05-idempotency.md) |
| **Stale Cache / Ghost Stock** | Pembeli melihat harga lama atau produk yang stok aslinya sudah habis. | Invalidation event-driven: saat order dibuat atau produk diupdate admin, backend memicu pembersihan key Redis via non-blocking `scanStream`. | [`docs/performance/02-stale-cache-and-invalidation.md`](./performance/02-stale-cache-and-invalidation.md) |
| **Cascading Slow Third-Party Hang** | API Midtrans atau kurir RajaOngkir lambat menyebabkan thread starvation. | Hierarki Timeout Budgeting ketat (Express 15s, Nginx 30s) dan soket Keep-Alive 65s agar koneksi tidak menggantung abadi. | [`docs/architecture/06-timeouts.md`](./architecture/06-timeouts.md) |
| **Kebocoran Data Kredensial di Log** | Kata sandi atau token sesi tercatat di log server dan rentan diintip. | Middleware `auditLogMiddleware` secara otomatis menyensor (*auto-redact*) field rahasia (`password`, `token`, `secret`, `credit_card`) menjadi `[REDACTED]`. | [`docs/security/11-log-aggregation-and-monitoring.md`](./security/11-log-aggregation-and-monitoring.md) |
| **AI Hallucination & Slow Latency** | AI mengarang voucher diskon atau response lambat membuat user frustrasi. | Guardrail fungsi tool calling terbatas dengan data riil DB, streaming SSE, dan batas waktu 5 detik sebelum auto-fallback ke bantuan manusia. | Bab 3 Dokumen Ini |

---

## 8. Panduan Verifikasi & Referensi Dokumen Teknis

Dokumen PRD ini beroperasi sebagai **Pusat Referensi Tunggal (*Single Source of Truth*)** yang terhubung langsung dengan seluruh pedoman teknis di repositori:

1. **Pedoman Standar & Batasan:** [`docs/STANDAR_MINIMUM_VS_ENTERPRISE.md`](./STANDAR_MINIMUM_VS_ENTERPRISE.md)
2. **Spesifikasi Kontrak REST API (7 Berkas):** [`docs/api/README.md`](./api/README.md)
3. **Arsitektur Sistem Terdistribusi (8 Berkas):** [`docs/architecture/README.md`](./architecture/README.md)
4. **Optimasi & Integritas Basis Data (20 Berkas):** [`docs/database/README.md`](./database/README.md)
5. **Infrastruktur, Docker & DevOps (6 Berkas):** [`docs/infrastructure/README.md`](./infrastructure/README.md)
6. **Arsitektur Performa & Latensi Rendah (11 Berkas):** [`docs/performance/README.md`](./performance/README.md)
7. **Keamanan Aplikasi & Hardening OWASP (14 Berkas):** [`docs/security/README.md`](./security/README.md)
8. **Strategi Pengujian Monorepo (9 Berkas):** [`docs/testing/README.md`](./testing/README.md)

---
*Dokumen ini diperbarui dan diselaraskan secara komprehensif untuk memastikan keselarasan 100% antara visi produk, kenyamanan pengalaman pengguna, dan standar rekayasa perangkat lunak kelas produksi tingkat tinggi.*
