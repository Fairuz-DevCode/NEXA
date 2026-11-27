# Product Requirements Document (PRD)

## Sistem Manajemen Siklus Voucher (3-Tier Distribution) & Anchor Pricing Strategy

| Metadata | Keterangan |
| :--- | :--- |
| **Document Version** | v1.0.0 |
| **Status** | Draft for Review |
| **Author** | Nexa Engineering & Product Team |
| **Target Release** | Sprint Checkout & Marketing Optimization |
| **Related Modules** | `ManageDiscount`, `ManageCustomers`, `OrderService`, `PromoHelper`, `ProductCatalog`, `Home` |

---

## 1. Executive Summary

### 1.1 Problem Statement
1. **Ketiadaan Batas Pemakaian Per Akun**: Saat ini voucher diskon hanya memeriksa kuota global toko. Pembeli dapat menggunakan kode voucher yang sama berulang kali di setiap checkout selama kuota toko belum habis, yang berpotensi merugikan margin toko.
2. **Ketiadaan Pengelolaan Voucher Khusus Pelanggan**: Admin belum dapat memberikan reward voucher eksklusif (misal diskon nominal tetap tanpa syarat belanja) secara langsung kepada pelanggan loyal (*top spenders*) tanpa mempublikasikan kode voucher tersebut ke semua orang.
3. **Admin Inefisiensi Alur Kerja (Context Switching)**: Untuk melihat pelanggan yang paling banyak belanja, admin harus membuka tab *Pelanggan*, lalu berpindah lagi ke tab *Voucher & Diskon* untuk membuat promo secara manual.
4. **Ketiadaan Efek Psikologis Anchor Pricing (Harga Coret)**: 5 produk terlaris (*Top 5 Products*) saat ini hanya menampilkan harga asli datar tanpa harga pembanding (*anchor price* dicoret), sehingga mengurangi dorongan psikologis pembeli (*urgency & perceived value*).

### 1.2 Proposed Solution
1. **Siklus Hidup Voucher Modern (Ala Shopee)**:
   - Voucher berstatus **sekali pakai per akun (1x use per user)**. Setelah checkout berhasil, voucher otomatis hilang dari daftar kupon aktif pembeli dan masuk ke riwayat pemakaian.
   - **Auto-Restore Kuota**: Jika pesanan dibatalkan (`cancel`), hak pemakaian voucher otomatis dikembalikan ke akun pembeli dan kuota toko dipulihkan.
2. **Struktur Distribusi 3 Kategori Voucher**:
   - **Kategori 1 (Semua Akun / Guaranteed)**: Otomatis tersedia untuk semua pembeli terdaftar (contoh: Tiket Gratis Ongkir minimal belanja Rp 50.000). Jatah pasti 1x per akun tanpa takut kehabisan kuota orang lain.
   - **Kategori 2 (Flash Drop / Rebutan)**: Memiliki kuota global terbatas (misal 50 kuota pertama). Siapa cepat dia dapat (*first-come, first-served*).
   - **Kategori 3 (Reward Khusus VIP / Manual Admin)**: Diberikan langsung oleh admin kepada akun pembeli tertentu, berupa potongan nominal tetap tanpa syarat minimal belanja.
3. **Sub-Tab Baru di Halaman "Manage Voucher"**:
   - Menambahkan 2 sub-tab:
     - `Sub-Tab 1: Katalog Voucher & Promo Toko`
     - `Sub-Tab 2: Reward Pelanggan Loyal` (Kloning tabel pelanggan lengkap dengan metrik total transaksi dan akumulasi belanja, dilengkapi tombol aksi `[🎁 Beri Voucher]`).
4. **Anchor Pricing Visual pada 5 Top Produk**:
   - Menerapkan markup visual harga coret (+10% MSRP coret) dengan badge penghematan (*Save 10%*) pada 5 produk terlaris di katalog Beranda (*Home Featured*) dan widget 5 Top Produk di Dashboard Admin.

### 1.3 Success Metrics (KPIs)
* **0% Eksploitasi Voucher**: Tidak ada akun yang dapat menggunakan voucher aktif lebih dari 1 kali pemakaian.
* **100% Konsistensi Kuota & Auto-Restore**: Pengembalian kuota dan status voucher 100% akurat saat pesanan berstatus batal.
* **Kecepatan Pemberian Reward VIP < 15 Detik**: Admin dapat menghadiahi voucher ke pelanggan loyal langsung dari sub-tab voucher dalam 1 kali alur dialog modal.
* **Peningkatan Konversi Top 5 Produk**: Memberikan kejelasan *perceived savings* bagi pembeli pada etalase produk utama.

---

## 2. User Experience & Functionality

### 2.1 User Personas
1. **Nexa Store Admin / Finance Manager**: Mengatur margin promosi, memantau beban voucher, serta memberi apresiasi diskon khusus kepada pelanggan setia.
2. **Pelanggan Reguler**: Menikmati voucher gratis ongkir standar yang pasti bisa dipakai 1x tanpa takut kuotanya dihabiskan orang lain.
3. **Pelanggan VIP (Top Spender)**: Menerima voucher kejutan eksklusif dari admin yang langsung muncul di akunnya tanpa diketahui publik.

### 2.2 User Stories & Acceptance Criteria

#### Story 1: Siklus Sekali Pakai & Auto-Restore Voucher
> **Sebagai** Pembeli,  
> **Saya ingin** voucher yang sudah saya gunakan hilang dari daftar kupon aktif checkout,  
> **Namun jika** pesanan saya dibatalkan, voucher tersebut kembali aktif di akun saya.

* **Acceptance Criteria**:
  * [x] Saat checkout berhasil dibuat, voucher yang dipakai otomatis bertambah statusnya menjadi `is_used = true` bagi akun tersebut.
  * [x] Voucher yang telah dipakai tidak lagi muncul pada modal pemilihan voucher checkout maupun daftar voucher aktif profil.
  * [x] Jika pembeli mencoba mengetik kode voucher yang sudah pernah digunakannya, sistem menolak dengan pesan: *"Anda sudah pernah menggunakan voucher ini"*.
  * [x] Jika pesanan berstatus `cancel`, sistem secara otomatis mengembalikan voucher menjadi aktif (`is_used = false`) dan mengurangi `used_count` pada kuota toko.

#### Story 2: Sub-Tab "Reward Pelanggan Loyal" di Menu Manage Voucher
> **Sebagai** Admin Toko,  
> **Saya ingin** melihat data pelanggan dan menghadiahkan voucher khusus langsung dari tab Manage Voucher,  
> **Sehingga** saya tidak perlu berpindah-pindah halaman antara menu Pelanggan dan menu Voucher.

* **Acceptance Criteria**:
  * [x] Halaman `ManageDiscount.tsx` memiliki 2 sub-tab:
    1. *Katalog Voucher & Promo Toko*
    2. *Reward Pelanggan Loyal*
  * [x] Sub-tab *Reward Pelanggan Loyal* menampilkan tabel pelanggan: Nomor, Nama & Avatar, Kontak/Alamat, Total Transaksi, Total Akumulasi Belanja, Status, Tanggal Bergabung, dan Kolom Aksi.
  * [x] Terdapat tombol aksi **`[🎁 Beri Voucher]`** di setiap baris pelanggan.
  * [x] Mengklik tombol tersebut membuka modal pop-up:
    - Input Kode Voucher (Auto-generate unik, misal: `VIP-FAIRUZ-100K`).
    - Input Potongan Nominal Tetap (Pilihan B: Rp 50.000, Rp 100.000, Rp 250.000, atau input nominal bebas).
    - Minimal Belanja: Default Rp 0 (Tanpa syarat belanja).
    - Masa Berlaku: Pilihan 7 hari / 30 hari / Always On.
  * [x] Voucher yang dibuat hanya terafiliasi dengan `user_id` pelanggan tersebut dan langsung muncul di profil serta checkout mereka. Pembeli lain yang mencoba memasukkan kode ini akan ditolak.

#### Story 3: Visual Anchor Price (Harga Coret) pada 5 Top Produk
> **Sebagai** Pembeli,  
> **Saya ingin** melihat harga coret pembanding pada produk-produk terlaris,  
> **Sehingga** saya merasakan nilai hemat dan keuntungan penawaran saat berbelanja.

* **Acceptance Criteria**:
  * [x] 5 produk terlaris di katalog Beranda (*Home*) menampilkan harga coret (+10% di atas harga jual) dengan format visual dicoret `~~Rp 1.650.000~~` dan badge `HEMAT 10%`.
  * [x] Harga transaksi saat ditambahkan ke keranjang dan checkout tetap menggunakan harga jual asli (`Rp 1.500.000`).
  * [x] Widget 5 Top Katalog di Dashboard Admin menampilkan indikator harga jual vs harga anchor coret.

### 2.3 Non-Goals (Batasan Ruang Lingkup)
* Tidak mengubah sistem tier loyalty poin yang sudah berjalan (1 Pts = Rp 1.000 tetap berfungsi independen).
* Tidak menerapkan multi-use voucher untuk satu akun yang sama (seluruh voucher promo berlaku 1x per akun per periode).

---

## 3. Technical Specifications

### 3.1 Skema Relasi Database (Prisma Schema Update)

```prisma
// 1. Model Relasi Kepemilikan & Status Pakai Voucher per User
model user_vouchers {
  id          Int       @id @default(autoincrement())
  user_id     Int
  voucher_id  Int
  is_used     Boolean   @default(false)
  used_at     DateTime? @db.Timestamp(6)
  order_id    Int?
  created_at  DateTime  @default(now()) @db.Timestamp(6)

  users       users     @relation(fields: [user_id], references: [id], onDelete: Cascade)
  vouchers    vouchers  @relation(fields: [voucher_id], references: [id], onDelete: Cascade)

  @@unique([user_id, voucher_id])
  @@index([user_id])
  @@index([voucher_id])
}

// 2. Pembaruan Model Vouchers Eksisting
model vouchers {
  id                Int             @id @default(autoincrement())
  code              String          @unique @db.VarChar(50)
  description       String          @default("") @db.VarChar(255)
  discount_type     String          @default("Nominal Tetap (Rp)") @db.VarChar(50)
  discount_label    String          @default("Rp 100.000") @db.VarChar(100)
  discount_value    Int             @default(0)
  max_discount      Int?
  min_purchase      Int             @default(0)
  quota             Int?
  period_label      String          @default("Always On") @db.VarChar(100)
  valid_until       DateTime?       @db.Timestamp(6)
  is_active         Boolean         @default(true)
  distribution_type String          @default("all_users") @db.VarChar(30) // 'all_users' | 'limited_claim' | 'manual_user'
  target_user_id    Int?            // Jika diisi, hanya user_id ini yang berhak menggunakan
  created_at        DateTime        @default(now()) @db.Timestamp(6)

  user_vouchers     user_vouchers[]
}
```

### 3.2 Diagram Alur Siklus Hidup Voucher (Voucher Lifecycle)

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    actor User as Pelanggan VIP
    participant UI as Nexa Checkout / Profile
    participant Backend as Order & Promo Helper
    participant DB as PostgreSQL (user_vouchers)

    Admin->>Backend: Kirim Hadiah Voucher Nominal Rp 100rb ke User ID 3
    Backend->>DB: INSERT vouchers (target_user_id: 3) & user_vouchers (is_used: false)
    User->>UI: Buka Checkout, Centang Voucher Hadiah
    UI->>Backend: POST /api/orders/validate-promo (code: VIP-FAIRUZ-100K)
    Backend->>DB: Validasi target_user_id == 3 AND is_used == false
    Backend-->>UI: Potongan Rp 100.000 Valid
    User->>UI: Klik "Buat Pesanan Sekarang"
    UI->>Backend: POST /api/orders
    Backend->>DB: UPDATE user_vouchers SET is_used = true, order_id = newOrder.id
    Note over User,UI: Voucher otomatis hilang dari daftar kupon aktif
    opt Jika Pesanan Dibatalkan (Cancel Order)
        Admin->>Backend: PUT /api/orders/:id/status (status: cancel)
        Backend->>DB: UPDATE user_vouchers SET is_used = false WHERE order_id = order.id
        Note over User,UI: Voucher otomatis kembali aktif di akun User
    end
```

### 3.3 Integrasi API Endpoints

1. **`GET /api/admin/customers`**:
   - Mendukung pengambilan daftar pelanggan untuk Sub-Tab *Reward Pelanggan Loyal*.
2. **`POST /api/admin/vouchers/reward-customer`**:
   - Payload:
     ```json
     {
       "target_user_id": 3,
       "code": "VIP-FAIRUZ-100K",
       "description": "Apresiasi Spesial Pelanggan Setia Nexa",
       "discount_value": 100000,
       "min_purchase": 0,
       "valid_days": 30
     }
     ```
3. **`GET /api/user/vouchers-points`**:
   - Memfilter voucher: hanya menampilkan voucher `all_users` yang belum pernah dipakai oleh user, voucher `limited_claim` yang berhasil diklaim, dan voucher `manual_user` yang memang ditujukan untuk user tersebut.
4. **`POST /api/orders/validate-promo` & `createOrder`**:
   - Memverifikasi kepemilikan dan status `is_used` sebelum diskon diterapkan.

---

## 4. Anchor Pricing Mechanics (5 Top Products)

### 4.1 Algoritma Kalkulasi Anchor Price
* Untuk 5 produk terlaris berdasarkan akumulasi kuantitas penjualan (`order_items.quantity`):
  $$\text{Anchor Price} = \text{RoundUp}\left(\text{Price} \times 1.10, -3\right)$$
  *(Dinaikkan 10% dan dibulatkan ke kelipatan Rp 1.000 terdekat)*.
* Contoh:
  - Harga Jual Asli: **Rp 1.500.000**
  - Harga Coret Display: **Rp 1.650.000**
  - Badge Visual: `HEMAT 10% (Rp 150.000)`

### 4.2 Komponen Tampilan (Visual Display)
* **Katalog Beranda (`Home.tsx`)**:
  - Teks abu-abu dicoret halus: `line-through text-gray-400 text-xs`
  - Teks harga jual tebal: `font-extrabold text-blue-600 text-base`
  - Chip badge: `bg-rose-50 text-rose-600 font-bold border border-rose-200 text-[10px]`
* **Dashboard Admin (`Dashboard.tsx`)**:
  - Kolom metrik penjualan menambahkan indikator nilai tambah margin.

---

## 5. Rencana Tahapan Pelaksanaan (Roadmap)

| Tahap | Fokus Pekerjaan | Deliverables |
| :--- | :--- | :--- |
| **Fase 1** | **Database & Backend Voucher Lifecycle** | Migration Prisma `user_vouchers`, pembaruan `PromoHelper` & `OrderService` (validasi 1x pakai & auto-restore saat cancel). |
| **Fase 2** | **Sub-Tab Manage Voucher & Reward VIP** | Penambahan 2 sub-tab di `ManageDiscount.tsx`, tabel pelanggan loyal, dan Modal `[Beri Voucher]` (Diskon Nominal Tetap). |
| **Fase 3** | **Anchor Pricing (5 Top Products)** | Implementasi harga coret visual pada 5 Top Produk di Beranda dan Dashboard Admin. |
| **Fase 4** | **Testing & Verifikasi End-to-End** | Pengujian checkout dengan voucher sekali pakai, verifikasi hilangnya voucher setelah order, dan auto-restore saat pesanan dibatalkan. |

---

## 6. Persetujuan & Tinjauan

Dokumen ini disusun untuk memastikan keselarasan arsitektur sistem antara tim pengembang dan pemilik produk sebelum implementasi kode dimulai.  
Silakan berikan masukan atau konfirmasi persetujuan untuk melanjutkan ke tahap eksekusi.
