# UMKM Panjalu

Katalog digital produk UMKM Panjalu dengan model **display-to-WhatsApp**: pembeli menjelajah produk di web, lalu diarahkan langsung ke WhatsApp penjual untuk closing. Bukan marketplace transaksional (tanpa payment gateway / keranjang).

Dibangun sesuai `PRD_UMKM_Panjalu.md`, dengan beberapa keputusan desain diselesaikan dari hasil review PRD (lihat [Keputusan Desain](#keputusan-desain)).

## Tech stack

- **Next.js 15** (App Router, React 19, TypeScript) + **Tailwind CSS**
- **Supabase** — Postgres, Auth, Storage, Row Level Security
- Deploy target: **Vercel** + Supabase

## Prasyarat

- Node.js 18.18+ (disarankan 20+)
- Akun & project **Supabase**

## Setup

```bash
npm install
```

1. **Buat project Supabase**, lalu salin `Project URL` dan `anon public key` dari _Project Settings → API_.
2. Salin env:
   ```bash
   cp .env.example .env.local
   ```
   Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `NEXT_PUBLIC_SITE_URL`.
3. **Terapkan migrasi database** (urut) via _Supabase Studio → SQL Editor_, atau Supabase CLI:
   ```
   supabase/migrations/0001_schema.sql
   supabase/migrations/0002_functions.sql
   supabase/migrations/0003_rls.sql
   supabase/migrations/0004_storage.sql
   supabase/migrations/0005_seed.sql
   ```
   Detail & bootstrap admin: lihat [`supabase/README.md`](supabase/README.md).
4. **Auth settings** (Supabase → Authentication):
   - _URL Configuration_ → tambahkan `${NEXT_PUBLIC_SITE_URL}/auth/callback` ke **Redirect URLs**.
   - _Email confirmation_: boleh ON atau OFF. Jika ON, penjual harus konfirmasi email dulu; profil toko tetap terprovisi otomatis (via trigger `handle_new_user`).
5. **Bootstrap Super Admin** — daftar akun biasa, lalu jalankan snippet di akhir `0005_seed.sql` untuk mengangkatnya jadi `super_admin`.
6. Jalankan:
   ```bash
   npm run dev
   ```

## Skrip

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan hasil build |
| `npm run typecheck` | Cek tipe TypeScript |

## Struktur

```
src/
├── app/
│   ├── (publik)  page.tsx, produk/, toko/, kategori/, + halaman statis
│   ├── login/, daftar-penjual/, auth/callback/
│   ├── dashboard/           # panel penjual (gated by seller status)
│   ├── admin/               # panel super admin (gated by role)
│   ├── actions/             # server actions (auth, seller, product, admin)
│   ├── sitemap.ts, robots.ts
│   └── layout.tsx, globals.css
├── components/  ui/ (primitives) + fitur (product-card, panel-shell, dsb)
├── lib/         supabase/ (client/server/middleware), queries, auth, types, utils, validations
supabase/migrations/  skema, fungsi/trigger, RLS, storage, seed
```

## Keputusan Desain

Diselesaikan dari review PRD:

- **Status produk** dipecah: `status_moderasi` (draft/menunggu_review/aktif/ditolak), `status_stok` (tersedia/habis/pre_order), plus dua boolean visibilitas — `is_active` (jeda oleh penjual) dan `is_hidden_by_admin` (sembunyikan sementara oleh admin). Penangguhan penjual menyembunyikan produk lewat join status penjual, **tanpa** menimpa status moderasi (tidak ada kehilangan data).
- **Kategori**: tepat satu per produk (wajib).
- **Re-moderasi**: menyunting produk yang sudah tayang mengembalikannya ke antrean review (default aman; mudah dilonggarkan di `updateProductAction`).
- **Privasi alamat**: `alamat` disimpan privat (hanya admin), `wilayah` yang tampil ke publik.
- **Counter views/klik**: lewat RPC `SECURITY DEFINER` (bukan UPDATE publik).
- **Anti eskalasi**: trigger mencegah user mengubah `role`-nya sendiri atau menyetujui/menolak akun & produknya sendiri.
- **Slug unik global** untuk produk/toko; slug tetap stabil saat nama diubah (menjaga SEO).
- **Registrasi penjual** terprovisi atomik oleh trigger DB dari metadata signup → bekerja baik dengan email confirmation ON maupun OFF.
- **Ajukan ulang**: penjual yang ditolak bisa resubmit via RPC `reapply_seller`.

## Catatan & batasan (v1)

- Verifikasi nomor WhatsApp = validasi format + moderasi manual admin (OTP WA butuh WA Business API — di luar cakupan v1).
- Counter bersifat best-effort; belum ada dedup bot.
- Rate limiting form publik belum dipasang (disarankan Cloudflare Turnstile/hCaptcha sebelum produksi).

## Lisensi

Proyek untuk UMKM Panjalu.
