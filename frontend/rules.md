# Frontend Architecture & Coding Rules

Dokumen ini berisi panduan, aturan, dan konvensi penulisan kode di frontend agar kode tetap **modular**, **rapi**, **mudah diuji (*testable*)**, dan **mudah dirawat (*maintainable*)**.

---

## 1. Filosofi Desain: Modularitas & Feature-Driven

Arsitektur frontend proyek ini menggunakan pendekatan **Feature-Driven Architecture** (arsitektur berbasis fitur). Setiap fitur besar diperlakukan sebagai modul independen (*self-contained module*) yang memiliki logikanya sendiri.

Tujuan utama dari arsitektur ini:
1. **Tidak ada file raksasa (*god-file*)**: Memecah kode ribuan baris menjadi bagian-bagian kecil dengan satu tanggung jawab yang jelas.
2. **Mudah dicari**: Jika ingin memperbaiki cart, buka `src/modules/cart/`. Jika ingin mengubah logic auth, buka `src/modules/auth/`.
3. **Mudah dihapus/dimodifikasi**: Menghapus atau mengubah satu fitur tidak merusak fitur lain.

---

## 2. Konsep `shared/` vs `modules/`

Pemisahan paling fundamental di dalam folder `src/` adalah antara **`shared/`** dan **`modules/`**.

```text
src/
  ├── shared/        <-- Domain-agnostic (Umum & Netral)
  ├── modules/       <-- Domain-specific (Fitur Bisnis Spesifik)
  └── types/         <-- Definisi TypeScript Global
```

### A. Folder `src/shared/` (Komponen & Utilitas Umum)
* **Karakteristik**: Bersifat netral / *domain-agnostic*. Tidak terikat dengan aturan bisnis fitur manapun.
* **Kapan sesuatu masuk ke `shared/`?**
  * Komponen UI dasar yang dipakai di banyak tempat: `Button`, `Modal`, `Navbar`, `Footer`, `LoadingSpinner`, `Toast`, `EmptyState`.
  * Konfigurasi dasar: `api.ts` (Axios base instance, interceptor token, refresh token global).
  * Utilitas umum: `imageUrl.ts`, formatting tanggal, formatting mata uang.
* **⚠️ ATURAN EMAS `shared/`:**
  > File di dalam `src/shared/` **TIDAK BOLEH** mengimpor apa pun dari `src/modules/`. Hubungan dependensinya hanya satu arah: **`modules -> shared`**.

### B. Folder `src/modules/` (Fitur Bisnis)
* **Karakteristik**: Bersifat spesifik terhadap kebutuhan bisnis tertentu (*domain-bounded*).
* **Contoh Modul**:
  * `auth`: Login, Register, 2FA/MFA, Session.
  * `cart`: Keranjang belanja, update kuantitas, sync cart ke server.
  * `catalog`: Daftar katalog produk, filter brand/kategori, pencarian.
  * `product-detail`: Galeri gambar, pilihan varian, ulasan produk, wishlist.
  * `checkout`: Pemilihan alamat, hitung ongkir kurir, pembayaran Midtrans.
  * `profile`: Data profil pengguna, riwayat pesanan, manajemen alamat.
  * `admin`: Dashboard admin, kelola produk, kelola pesanan, diskon.
  * `home`: Halaman landing page / beranda.

---

## 3. Separation of Concerns (SoC) di Setiap Modul

Setiap folder di dalam `src/modules/<feature>/` harus mengikuti pembagian tanggung jawab yang seragam:

```text
src/modules/<feature>/
  ├── components/    # 1. UI Murni (Presentational / Stateless)
  ├── hooks/         # 2. Logic & State (Custom Hooks)
  ├── services/      # 3. Data Access / Network Layer (<feature>Api.ts)
  ├── constants/     # 4. Nilai Statis & Konfigurasi UI
  ├── pages/         # 5. Halaman Router (Integrator / Orchestrator)
  ├── context/       # (Opsional) Global State lingkup fitur (misal: AuthContext, CartContext)
  ├── schemas/       # (Opsional) Validasi Zod / Form Schema
  └── index.tsx      # Public API / Pintu Keluar-Masuk Modul
```

### Detail Peran Masing-Masing Lapisan:

#### 1. `services/` (Lapisan Jaringan / HTTP)
* **Tanggung Jawab**: Menghubungi backend API menggunakan instance Axios (`API.get()`, `API.post()`).
* **Aturan**:
  * Hanya berisi fungsi murni (*pure async functions*).
  * **DILARANG** menggunakan React Hook (`useState`, `useEffect`) di dalam folder ini.
  * Mengembalikan data yang sudah di-unემbed/diparse (misal: `res.data.payload` atau `res.data.data`).
  * *Contoh*: `cartApi.ts`, `catalogApi.ts`, `authApi.ts`.

#### 2. `hooks/` (Lapisan State & Logika Bisnis)
* **Tanggung Jawab**: Menampung semua logika React (`useState`, `useEffect`, `useCallback`, `useMemo`), validasi form, dan pemanggilan service API.
* **Aturan**:
  * Jangan menaruh kode JSX / elemen HTML di dalam hook.
  * Mengembalikan objek yang berisi data (*state*) dan fungsi aksi (*handlers*) yang siap dipakai oleh UI.
  * *Contoh*: `useCart.ts`, `useProductCatalog.ts`, `useProductReviews.ts`.

#### 3. `components/` (Lapisan Tampilan UI)
* **Tanggung Jawab**: Menampilkan visual (HTML/JSX) dan styling (Tailwind CSS).
* **Aturan**:
  * Bersifat *Presentational* ("Dumb Components"). Menerima data dan fungsi melalui `props`.
  * **DILARANG** memanggil API langsung (seperti `api.get(...)`) di dalam komponen UI. Selalu panggil via hook atau terima dari props.
  * Hanya boleh memiliki state lokal untuk urusan visual murni (contoh: status buka/tutup accordion, toggle lihat password).

#### 4. `pages/` (Lapisan Orkestrator Halaman)
* **Tanggung Jawab**: File yang didaftarkan ke React Router.
* **Aturan**:
  * Bertugas sebagai "lem" / perekat. Halaman memanggil custom hook, lalu mendistribusikan data ke komponen-komponen anak.
  * Halaman harus tetap ringkas (*thin pages*), bukan menumpuk ratusan baris kode JSX di sini.

#### 5. `constants/` (Lapisan Konstanta)
* **Tanggung Jawab**: Nilai konstan yang tidak berubah saat runtime (opsi dropdown, label tabs navigasi, badge styling).
* **Aturan**:
  * Hindari *magic strings* di dalam komponen JSX. Simpan di folder constants.

#### 6. `index.tsx` (Public Barrel Export)
* **Tanggung Jawab**: Pintu resmi untuk mengakses isi modul dari modul lain.
* **Aturan**:
  * Ekspor halaman utama, hook publik, dan service yang perlu dipakai oleh modul lain.
  * Import antar modul lain harus melalui `index.tsx` ini, misalnya:
    ```typescript
    // ✅ BENAR (lewat public export):
    import { useCart } from '../cart';
    import { getProductById } from '../catalog';

    // ❌ HINDARI (akses terlalu dalam):
    import { getProductById } from '../catalog/services/catalogApi';
    ```

---

## 4. Alur Kerja Data (*Data Flow*)

Alur jalannya data harus selalu satu arah dan tidak saling melompati lapisan:

$$\text{User Click} \longrightarrow \text{UI Component} \longrightarrow \text{Custom Hook} \longrightarrow \text{Service (*Api.ts)} \longrightarrow \text{Backend API}$$

Dan saat respons kembali:

$$\text{Backend API} \longrightarrow \text{Service (*Api.ts)} \longrightarrow \text{Custom Hook (State Update)} \longrightarrow \text{UI Component (Re-render)}$$

---

## 5. Ringkasan Do's & Don'ts (Boleh & Dilarang)

| Kategori | ✅ LAKUKAN (Do) | ❌ HINDARI (Don't) |
| :--- | :--- | :--- |
| **Panggilan API** | Panggil lewat `services/<feature>Api.ts`. | Memanggil `api.post(...)` langsung di dalam komponen JSX. |
| **Ukuran File** | File di kisaran 100 - 200 baris tetap boleh disatukan dalam satu file bersama sub-komponennya (hindari pemecahan berlebihan/file bloat). Jika melebihi 200 baris, **tanyakan user terlebih dahulu** sebelum memecah komponennya. | Memecah komponen kecil secara berlebihan sehingga folder membengkak (*file bloat*), atau memecah file tanpa konfirmasi ke user. |
| **State Modul** | Kelompokkan logika state yang rumit ke dalam `hooks/use<Feature>.ts`. | Menulis 10+ `useState` dan 5 `useEffect` bertumpuk di file `Page.tsx`. |
| **Shared Folder** | Jadikan `shared` murni komponen dasar yang tidak tahu-menahu soal auth, order, atau cart. | Mengimpor `useCart` atau `AuthContext` di dalam `shared/components/Button.tsx`. |
| **Tipe Data** | Tulis tipe data di `src/types/index.ts` atau file schema terkait. | Menggunakan tipe `any` sembarangan untuk data response backend. |
| **Export** | Gunakan `index.tsx` di tiap modul sebagai gerbang publik. | Melakukan import berbelit-belit dengan path relatif yang sangat panjang. |
