# Database — UMKM Panjalu (Supabase / Postgres)

Terapkan file `.sql` di `migrations/` secara **berurutan**. Idempoten (aman dijalankan ulang).

| File | Isi |
|---|---|
| `0001_schema.sql` | Extensions, enum, tabel, index |
| `0002_functions.sql` | `is_admin()`, trigger `updated_at`, provisi user baru (`handle_new_user`), guard anti-eskalasi, RPC counter & `reapply_seller` |
| `0003_rls.sql` | Grant + Row Level Security untuk semua tabel |
| `0004_storage.sql` | Bucket `product-images` & `seller-logos` + policy (baca publik, tulis khusus pemilik) |
| `0005_seed.sql` | Kategori awal, halaman statis, pengaturan situs |

## Cara menerapkan

### Opsi A — Supabase Studio (paling mudah)
_SQL Editor_ → tempel isi tiap file (urut `0001`→`0005`) → **Run**.

### Opsi B — Supabase CLI
```bash
supabase link --project-ref <ref>
supabase db push        # jika memakai folder migrations resmi
# atau jalankan tiap file:
psql "$DATABASE_URL" -f migrations/0001_schema.sql
psql "$DATABASE_URL" -f migrations/0002_functions.sql
psql "$DATABASE_URL" -f migrations/0003_rls.sql
psql "$DATABASE_URL" -f migrations/0004_storage.sql
psql "$DATABASE_URL" -f migrations/0005_seed.sql
```

## Bootstrap Super Admin

Tidak ada pendaftaran admin dari UI (disengaja). Setelah orang tersebut membuat akun biasa, trigger `guard_profile_role()` memblokir perubahan `role` untuk non-admin — dan SQL Editor tidak punya sesi login. Jadi matikan trigger-nya sesaat untuk promosi satu kali ini:

```sql
alter table public.profiles disable trigger trg_guard_profile_role;

update public.profiles
set role = 'super_admin'
where id = (select id from auth.users where email = 'admin@umkmpanjalu.web.id');

alter table public.profiles enable trigger trg_guard_profile_role;
```

## Model keamanan (ringkas)

- **RLS** adalah gerbang otorisasi utama:
  - `products`/`sellers`: publik hanya melihat yang `aktif` + penjual `active`; pemilik melihat miliknya; admin penuh.
  - Penjual **tidak bisa** menyetujui produk/akunnya sendiri atau mengubah `role` — dijaga trigger `guard_*` + policy.
- **Storage**: tulis dibatasi ke folder `{seller_id}/...` milik pengguna; baca publik.
- **Counter** (`jumlah_views`, `jumlah_klik_wa`) hanya bisa dinaikkan lewat RPC `increment_product_view` / `increment_product_wa_click` (SECURITY DEFINER), bukan UPDATE langsung oleh anon.

## Catatan operasional

- Menghapus kategori yang masih dipakai produk akan gagal (`ON DELETE RESTRICT`) — pindahkan produknya dulu.
- Menghapus produk mengapus baris `product_images` (cascade); file di Storage dihapus best-effort oleh server action. Jika ada penghapusan lewat SQL langsung, bersihkan objek Storage terkait secara manual.
