# Product Requirements Document (PRD)
## UMKM Panjalu — Platform Display & Katalog Produk UMKM

| | |
|---|---|
| **Nama Produk** | UMKM Panjalu |
| **Domain** | umkmpanjalu.web.id |
| **Versi Dokumen** | 1.0 |
| **Tanggal** | 25 Agustus 2026 |
| **Status** | Draft untuk Review |

---

## 1. Ringkasan Eksekutif

UMKM Panjalu adalah platform katalog digital yang menampilkan produk-produk dari pelaku Usaha Mikro, Kecil, dan Menengah (UMKM) di wilayah Panjalu. Platform ini **bukan** marketplace transaksional (tidak ada payment gateway, checkout, atau keranjang belanja bawaan platform) — melainkan etalase digital di mana setiap produk yang diminati pembeli akan langsung meneruskan mereka ke WhatsApp penjual terkait untuk negosiasi dan transaksi lanjutan.

Tujuan utama: membantu UMKM lokal memiliki kehadiran digital yang mudah diakses, murah dioperasikan, dan tidak bergantung pada platform pihak ketiga (seperti hanya mengandalkan Instagram/Facebook), sekaligus memberi kemudahan bagi penjual untuk mengelola produknya sendiri tanpa perlu keahlian teknis.

Meskipun bernama "UMKM Panjalu", cakupan wilayah pendaftaran tidak dibatasi secara ketat — UMKM dari luar wilayah Panjalu juga dapat bergabung dan mendaftar sebagai penjual.

---

## 2. Latar Belakang & Masalah yang Diselesaikan

**Masalah yang dihadapi UMKM Panjalu saat ini:**
- Produk UMKM tersebar di berbagai platform (WA status, story IG, grup Facebook) sehingga sulit ditemukan calon pembeli.
- Tidak ada katalog terpusat yang merepresentasikan UMKM di wilayah Panjalu sebagai satu identitas kolektif.
- Banyak penjual UMKM tidak memiliki kemampuan teknis untuk membuat website sendiri.
- Transaksi UMKM skala kecil pada dasarnya masih berbasis komunikasi langsung (chat, nego, COD) — sehingga integrasi payment gateway justru menambah kompleksitas yang tidak dibutuhkan.

**Solusi yang ditawarkan:**
Website katalog terpusat dengan model *display-to-WhatsApp*: pembeli menjelajah produk di web, lalu diarahkan langsung chat WhatsApp penjual untuk closing transaksi — sederhana, familiar, dan sesuai kebiasaan transaksi UMKM.

---

## 3. Tujuan Produk (Goals)

1. Menyediakan katalog produk UMKM Panjalu yang mudah diakses publik melalui web.
2. Memungkinkan setiap penjual UMKM mengelola (tambah/edit/hapus) produknya secara mandiri (self-service).
3. Mempercepat konversi "lihat produk → chat WhatsApp" dengan friksi minimal.
4. Memberi Super Admin kendali penuh atas kualitas data (moderasi penjual & produk) tanpa menjadi bottleneck operasional harian.
5. Membangun fondasi teknis yang murah dioperasikan (Vercel + Supabase, cocok untuk tier gratis di tahap awal) namun tetap bisa berkembang.

### Non-Goals (Di Luar Cakupan v1)
- Tidak ada sistem pembayaran online / payment gateway.
- Tidak ada keranjang belanja multi-produk lintas penjual.
- Tidak ada sistem pengiriman/kurir terintegrasi.
- Tidak ada fitur chat in-app (komunikasi tetap di WhatsApp).
- Tidak ada aplikasi mobile native (cukup web responsif).

---

## 4. Target Pengguna & Peran (User Roles)

### 4.1 Super Admin
Pengelola platform (kemungkinan dari pihak Desa/Kecamatan Panjalu, dinas terkait, atau pengelola komunitas UMKM).

**Kewenangan:**
- Mengelola akun Penjual (approve/reject pendaftaran, suspend/aktifkan akun).
- Melihat & memoderasi seluruh produk dari semua penjual (approve, edit, hapus, sembunyikan produk yang melanggar ketentuan).
- Mengelola kategori produk (tambah/edit/hapus kategori & sub-kategori).
- Mengelola konten halaman statis (Tentang Kami, Banner Beranda, dsb).
- Melihat dashboard statistik (jumlah penjual aktif, jumlah produk, produk terpopuler, dsb).
- Mengelola pengaturan umum situs (SEO meta, kontak, media sosial resmi).

### 4.2 Penjual (Seller/UMKM)
Pelaku UMKM yang telah terdaftar dan disetujui.

**Kewenangan:**
- Mendaftar akun secara mandiri (self-registration), melengkapi profil toko (nama usaha, deskripsi, nomor WhatsApp, alamat, jam operasional, logo/foto usaha).
- Menambah, mengedit, menghapus produk miliknya sendiri (nama, deskripsi, harga, kategori, foto produk, stok/status ketersediaan).
- Mengatur status aktif/nonaktif produk (misalnya saat stok habis) tanpa perlu menghapus.
- Melihat statistik dasar produknya (jumlah dilihat, jumlah klik "Hubungi via WhatsApp").
- Mengedit profil toko sendiri.
- Mengatur/menyesuaikan template pesan WhatsApp miliknya sendiri (lihat 6.2), yang digunakan saat pembeli klik tombol "Pesan via WhatsApp".

### 4.3 Pengunjung/Pembeli (Guest — tanpa akun)
Publik yang mengakses website untuk mencari produk.

**Kemampuan:**
- Menjelajah katalog produk (filter kategori, pencarian, sortir harga).
- Melihat detail produk & profil toko penjual.
- Klik tombol "Pesan via WhatsApp" yang membuka chat WhatsApp penjual dengan pesan template otomatis. Template pesan dapat dikustomisasi oleh masing-masing penjual (jika penjual belum mengatur template sendiri, sistem memakai template default global, mis. "Halo, saya tertarik dengan produk [Nama Produk] seharga [Harga] yang saya lihat di umkmpanjalu.web.id").
- Melihat daftar/direktori seluruh UMKM terdaftar berdasarkan wilayah/kategori usaha.

*Guest tidak memerlukan akun sama sekali — ini penting untuk memaksimalkan konversi.*

---

## 5. Alur Pengguna Utama (User Flows)

### 5.1 Alur Pendaftaran Penjual
1. Penjual membuka halaman "Daftar sebagai Penjual".
2. Mengisi form: nama usaha, nama pemilik, no. WhatsApp (wajib, tervalidasi format), email, password, alamat/wilayah usaha (tidak dibatasi hanya area Panjalu), kategori usaha, deskripsi singkat.
3. Submit → status akun: **Pending**.
4. Super Admin menerima notifikasi (email/dashboard) → review → **Approve** atau **Reject** (dengan alasan).
5. Jika approved, penjual menerima notifikasi email → bisa login dan mulai menambah produk.
6. Jika rejected, penjual menerima notifikasi dengan alasan penolakan dan bisa mengajukan ulang.

### 5.2 Alur Tambah Produk oleh Penjual
1. Login ke dashboard penjual.
2. Klik "Tambah Produk Baru".
3. Isi: nama produk, kategori, deskripsi, harga (atau "Hubungi untuk harga"), upload 1–5 foto, status stok (Tersedia/Habis/Pre-order).
4. Submit → produk masuk status **"Menunggu Review"**.
5. Super Admin melakukan review sederhana (approve/reject) melalui satu antrean moderasi tunggal — lihat Bagian 6.4.
6. Setelah disetujui, produk tayang di katalog publik dan halaman toko penjual.

### 5.3 Alur Pembeli Melakukan Pemesanan
1. Pembeli membuka umkmpanjalu.web.id.
2. Menjelajah/mencari produk via beranda, kategori, atau search bar.
3. Membuka halaman detail produk.
4. Klik tombol **"Pesan via WhatsApp"**.
5. Sistem redirect ke `https://wa.me/[nomor_penjual]?text=[pesan_template_penjual_atau_default_terisi_otomatis]`.
6. Percakapan dan transaksi berlanjut sepenuhnya di WhatsApp (di luar sistem).

---

## 6. Functional Requirements

### 6.1 Modul Autentikasi & Manajemen Akun
- Registrasi & login untuk Penjual dan Super Admin (Supabase Auth — email/password; opsional tambahkan login Google di fase berikutnya).
- Reset password via email.
- Proteksi rute berbasis role (middleware: guest / penjual / super_admin).
- Super Admin dapat menonaktifkan (suspend) akun penjual kapan saja — produk milik penjual yang disuspend otomatis disembunyikan dari katalog publik.

### 6.2 Modul Manajemen Profil Toko (Penjual)
- Field: nama usaha, logo/foto profil, deskripsi usaha, kategori usaha utama, nomor WhatsApp, alamat lengkap, link media sosial (opsional), jam operasional.
- **Template pesan WhatsApp**: setiap penjual dapat menyunting template pesan miliknya sendiri, dengan dukungan placeholder dinamis seperti `{nama_produk}`, `{harga}`, dan `{nama_toko}`. Jika penjual tidak mengatur template sendiri, sistem menggunakan template default global.
- Halaman publik "Profil Toko" (`/toko/[slug-nama-usaha]`) menampilkan semua produk milik penjual tersebut.

### 6.3 Modul Manajemen Produk (Penjual)
- CRUD produk penuh oleh pemilik produk (Row Level Security di Supabase memastikan penjual hanya bisa mengubah produknya sendiri).
- Multi-foto per produk (disimpan di Supabase Storage), dengan 1 foto ditandai sebagai foto utama/thumbnail.
- Field harga bersifat opsional — mendukung label "Hubungi untuk Harga" bagi produk yang harganya bervariasi/nego.
- Status produk: Draft, Menunggu Review, Aktif/Tayang, Nonaktif/Stok Habis, Ditolak.
- Slug otomatis per produk untuk URL SEO-friendly.

### 6.4 Modul Moderasi (Super Admin)
- Dashboard daftar seluruh produk lintas penjual dengan filter status.
- Aksi: Approve, Reject (+alasan), Sembunyikan sementara, Hapus permanen.
- Dashboard daftar seluruh penjual dengan filter status (Pending/Aktif/Suspended).
- **Model moderasi:** satu model tunggal — **pre-moderation** untuk seluruh produk baru (produk baru selalu berstatus "Menunggu Review" sebelum tayang). Model ini sengaja dibuat sederhana karena Super Admin dikelola oleh satu akun tanpa tim khusus; antrean moderasi dirancang ringkas (daftar + tombol Approve/Reject) agar cepat dikerjakan.

### 6.5 Modul Kategori
- Super Admin mengelola master kategori (mis. Kuliner, Fashion & Kerajinan, Pertanian & Hasil Bumi, Jasa, Lainnya).
- Setiap produk wajib memiliki minimal satu kategori.

### 6.6 Modul Katalog Publik & Pencarian
- Halaman beranda: banner/highlight, kategori unggulan, produk terbaru, direktori UMKM.
- Halaman daftar produk dengan filter (kategori, rentang harga, wilayah) dan pencarian teks (nama produk).
- Halaman detail produk: galeri foto, deskripsi, harga, info toko penjual, tombol WhatsApp, produk lain dari toko yang sama.
- Halaman direktori UMKM: daftar semua toko terdaftar, bisa difilter per kategori usaha.
- Fully responsive (mobile-first, karena mayoritas pembeli UMKM mengakses via ponsel).

### 6.7 Modul Statistik Dasar
- Penjual: melihat jumlah *views* dan jumlah klik tombol WhatsApp per produk.
- Super Admin: dashboard ringkasan (total penjual aktif, total produk tayang, produk & toko terpopuler, tren pendaftaran).

### 6.8 Modul Pengaturan Situs (Super Admin)
- Pengaturan SEO (meta title/description default, favicon, OG image).
- Pengaturan kontak resmi platform & tautan media sosial resmi UMKM Panjalu.
- Pengelolaan halaman statis (Tentang, Syarat & Ketentuan, Kebijakan Privasi, Cara Bergabung sebagai Penjual).

---

## 7. Kebutuhan Non-Fungsional

| Aspek | Kebutuhan |
|---|---|
| **Performa** | Time to First Byte < 1s (Vercel Edge/SSG-ISR untuk halaman katalog); gambar dioptimasi otomatis (next/image atau setara). |
| **SEO** | Setiap produk & toko punya URL unik, meta tag, dan structured data (schema.org Product) agar mudah ditemukan Google — penting karena ini kanal discovery utama selain WhatsApp. |
| **Keamanan** | Row Level Security (RLS) Supabase aktif di semua tabel; validasi input di frontend & backend; rate limiting pada form publik (registrasi, kontak) untuk cegah spam/bot. |
| **Skalabilitas** | Arsitektur stateless di Vercel; Supabase tier gratis cukup untuk tahap awal (<500MB DB, <1GB storage), dengan jalur upgrade jelas ke tier berbayar saat traffic tumbuh. |
| **Ketersediaan** | Uptime bergantung SLA Vercel + Supabase (umumnya 99.9%), cukup untuk skala UMKM lokal. |
| **Aksesibilitas** | Kontras warna memadai, ukuran tap-target ramah mobile, alt text untuk gambar produk. |
| **Bahasa** | Bahasa Indonesia sebagai satu-satunya bahasa di v1. |
| **Kepatuhan Data** | Nomor WhatsApp & data pribadi penjual disimpan sesuai praktik perlindungan data yang wajar; dokumen identitas (jika ada) tidak ditampilkan publik. |

---

## 8. Rancangan Skema Data (Supabase / PostgreSQL)

```
users (dikelola Supabase Auth, extended via tabel profiles)
├── profiles
│   ├── id (uuid, FK -> auth.users.id)
│   ├── role (enum: 'super_admin' | 'penjual')
│   ├── nama_lengkap
│   ├── created_at

sellers (profil toko, 1:1 dengan profiles yang role='penjual')
├── id (uuid, PK)
├── profile_id (FK -> profiles.id)
├── nama_usaha
├── slug (unique)
├── deskripsi
├── logo_url
├── nomor_whatsapp
├── alamat
├── wilayah
├── kategori_usaha_id (FK -> categories.id)
├── jam_operasional (jsonb / text)
├── template_pesan_whatsapp (text, nullable — mendukung placeholder {nama_produk}, {harga}, {nama_toko}; jika null pakai template default global)
├── status (enum: 'pending' | 'active' | 'suspended' | 'rejected')
├── alasan_reject (nullable)
├── created_at, updated_at

categories
├── id (uuid, PK)
├── nama
├── slug
├── parent_id (nullable, untuk sub-kategori)

products
├── id (uuid, PK)
├── seller_id (FK -> sellers.id)
├── category_id (FK -> categories.id)
├── nama_produk
├── slug
├── deskripsi
├── harga (nullable jika "Hubungi untuk Harga")
├── status_stok (enum: 'tersedia' | 'habis' | 'pre_order')
├── status_moderasi (enum: 'draft' | 'menunggu_review' | 'aktif' | 'ditolak' | 'disembunyikan')
├── alasan_reject (nullable)
├── jumlah_views (int, default 0)
├── jumlah_klik_wa (int, default 0)
├── created_at, updated_at

product_images
├── id (uuid, PK)
├── product_id (FK -> products.id)
├── url (Supabase Storage path)
├── is_primary (boolean)
├── urutan (int)

site_settings
├── key, value (key-value store untuk pengaturan situs)
```

**Catatan RLS (Row Level Security):**
- `sellers`: penjual hanya bisa `UPDATE` baris miliknya sendiri; `SELECT` publik hanya untuk status = 'active'.
- `products`: penjual hanya bisa `INSERT`/`UPDATE`/`DELETE` produk dengan `seller_id` miliknya; `SELECT` publik hanya untuk `status_moderasi = 'aktif'` DAN seller berstatus `active`.
- `super_admin` memiliki akses penuh via policy khusus role.

---

## 9. Tumpukan Teknologi (Tech Stack)

| Layer | Teknologi |
|---|---|
| Frontend & SSR/SSG | Next.js (React), di-hosting di **Vercel** |
| Styling | Tailwind CSS |
| Backend as a Service | **Supabase** (Postgres, Auth, Storage, Row Level Security) |
| Autentikasi | Supabase Auth (email/password, opsi tambah Google OAuth) |
| Penyimpanan Gambar | Supabase Storage (bucket `product-images`, `seller-logos`) |
| Notifikasi Email | Supabase Auth built-in / integrasi Resend atau sejenis untuk notifikasi approve/reject |
| Analitik | Vercel Analytics / Google Analytics (opsional) |
| Domain | umkmpanjalu.web.id, dikonfigurasi via DNS ke Vercel |

---

## 10. Peta Situs (Sitemap)

**Publik:**
- `/` — Beranda
- `/produk` — Katalog semua produk (filter & search)
- `/produk/[slug]` — Detail produk
- `/toko` — Direktori UMKM
- `/toko/[slug]` — Profil toko & daftar produknya
- `/kategori/[slug]` — Produk per kategori
- `/tentang`, `/syarat-ketentuan`, `/kebijakan-privasi`
- `/daftar-penjual` — Form pendaftaran penjual
- `/login`

**Dashboard Penjual (`/dashboard/...`):**
- `/dashboard` — Ringkasan (statistik dasar)
- `/dashboard/profil` — Edit profil toko
- `/dashboard/produk` — Daftar produk milik sendiri
- `/dashboard/produk/tambah`
- `/dashboard/produk/[id]/edit`

**Dashboard Super Admin (`/admin/...`):**
- `/admin` — Ringkasan statistik platform
- `/admin/penjual` — Kelola penjual (approve/reject/suspend)
- `/admin/produk` — Moderasi semua produk
- `/admin/kategori` — Kelola kategori
- `/admin/pengaturan` — Pengaturan situs

---

## 11. Metrik Keberhasilan (KPI)

| Metrik | Target Indikatif (3 bulan pertama) |
|---|---|
| Jumlah penjual UMKM terdaftar & aktif | ≥ 30 toko |
| Jumlah produk tayang | ≥ 150 produk |
| Total klik "Pesan via WhatsApp" | Dipantau sebagai indikator utama konversi minat → transaksi |
| Rata-rata waktu approval pendaftaran penjual | < 2x24 jam |
| Trafik organik dari pencarian Google | Meningkat bulan-ke-bulan (indikator SEO bekerja) |

---

## 12. Fase Pengembangan (Roadmap)

**Fase 1 — MVP (Prioritas Utama)**
- Auth (Super Admin & Penjual), registrasi & approval penjual.
- CRUD produk oleh penjual + upload foto.
- Katalog publik, detail produk, tombol redirect WhatsApp.
- Moderasi dasar produk & penjual oleh Super Admin.
- Kategori sederhana.

**Fase 2 — Penyempurnaan**
- Statistik views & klik WA per produk/toko.
- Pencarian & filter lebih baik (harga, wilayah).
- Optimasi SEO (structured data, sitemap.xml otomatis).
- Halaman direktori UMKM per kategori/wilayah.

**Fase 3 — Pengembangan Lanjutan (opsional, sesuai kebutuhan)**
- Notifikasi WhatsApp otomatis ke penjual saat produk baru perlu direview (via WA Business API).
- Sistem rating/testimoni sederhana (tanpa transaksi in-app).
- Multi-bahasa (jika target wisatawan).
- Integrasi Google Maps untuk lokasi toko fisik.

---

## 13. Risiko & Asumsi

| Risiko | Mitigasi |
|---|---|
| Penjual UMKM kurang familiar dengan dashboard digital | Sediakan panduan bergambar/video singkat cara tambah produk; UI dibuat sesederhana mungkin. |
| Spam pendaftaran akun palsu | Verifikasi nomor WhatsApp wajib (tanpa perlu dokumen identitas) + moderasi manual Super Admin di tahap awal. |
| Beban moderasi menumpuk pada Super Admin (satu akun sederhana) seiring pertumbuhan | Antrean moderasi dibuat seringkas mungkin (Bagian 6.4); jika volume produk terus bertambah, evaluasi ulang kebutuhan model auto-publish di fase berikutnya. |
| Nomor WhatsApp penjual berubah/tidak aktif | Penjual bisa update nomor kapan saja lewat dashboard profil. |
| Ketergantungan pada tier gratis Supabase/Vercel saat traffic naik | Pantau kuota secara berkala; siapkan anggaran migrasi ke tier berbayar sejak awal sebagai kontingensi. |

---

## 14. Keputusan yang Telah Diklarifikasi

Poin-poin berikut sebelumnya menjadi pertanyaan terbuka dan telah dikonfirmasi oleh stakeholder:

1. **Verifikasi pendaftaran penjual:** cukup verifikasi nomor WhatsApp, tidak memerlukan dokumen identitas (KTP/NIB).
2. **Cakupan wilayah:** tidak ada batasan wilayah yang ketat — UMKM dari luar Kecamatan Panjalu juga dapat mendaftar.
3. **Super Admin:** dikelola oleh satu akun admin sederhana, tanpa tim khusus untuk moderasi rutin.
4. **Template pesan WhatsApp:** dapat dikustomisasi per penjual (dengan template default global sebagai fallback), bukan hanya satu template global tetap.
5. **Monetisasi:** tidak ada rencana monetisasi — platform tetap gratis penuh untuk seluruh UMKM.

---

*Dokumen ini adalah draft awal dan terbuka untuk revisi berdasarkan masukan stakeholder sebelum masuk ke tahap desain teknis (ERD detail, wireframe, dan spesifikasi API).*
