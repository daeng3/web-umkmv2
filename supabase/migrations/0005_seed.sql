-- =============================================================================
-- UMKM Panjalu — 0005_seed.sql
-- Master categories, default static pages, and site settings.
-- Safe to re-run (on conflict do nothing / upsert).
-- =============================================================================

-- ------------------------------------------------------------- categories ---
insert into public.categories (nama, slug, urutan) values
  ('Kuliner',                 'kuliner',                 1),
  ('Fashion & Kerajinan',     'fashion-kerajinan',       2),
  ('Pertanian & Hasil Bumi',  'pertanian-hasil-bumi',    3),
  ('Jasa',                    'jasa',                    4),
  ('Lainnya',                 'lainnya',                 5)
on conflict (slug) do nothing;

-- ------------------------------------------------------------------ pages ---
insert into public.pages (slug, title, body) values
  ('tentang', 'Tentang UMKM Panjalu',
   'UMKM Panjalu adalah katalog digital yang menampilkan produk pelaku Usaha Mikro, Kecil, dan Menengah di wilayah Panjalu dan sekitarnya. Silakan lengkapi konten halaman ini melalui dashboard admin.'),
  ('syarat-ketentuan', 'Syarat & Ketentuan',
   'Konten Syarat & Ketentuan dapat disunting melalui dashboard admin.'),
  ('kebijakan-privasi', 'Kebijakan Privasi',
   'Kami menghormati privasi Anda. Nomor WhatsApp yang ditampilkan digunakan untuk menghubungkan pembeli dan penjual. Alamat lengkap penjual TIDAK ditampilkan ke publik. Konten lengkap dapat disunting melalui dashboard admin.'),
  ('cara-bergabung', 'Cara Bergabung sebagai Penjual',
   'Daftar melalui halaman "Daftar sebagai Penjual", lengkapi profil toko Anda, lalu tunggu persetujuan admin. Setelah disetujui, Anda dapat langsung menambahkan produk.')
on conflict (slug) do nothing;

-- ---------------------------------------------------------- site_settings ---
insert into public.site_settings (key, value) values
  ('site_title',          to_jsonb('UMKM Panjalu'::text)),
  ('site_description',    to_jsonb('Katalog produk UMKM Panjalu — temukan produk lokal dan pesan langsung via WhatsApp.'::text)),
  ('site_url',            to_jsonb('https://umkmpanjalu.web.id'::text)),
  ('default_wa_template', to_jsonb('Halo {nama_toko}, saya tertarik dengan produk *{nama_produk}* ({harga}) yang saya lihat di umkmpanjalu.web.id. Apakah masih tersedia?'::text)),
  ('contact_email',       to_jsonb(''::text)),
  ('contact_whatsapp',    to_jsonb(''::text)),
  ('social',              '{"instagram":"","facebook":"","tiktok":""}'::jsonb),
  ('og_image',            to_jsonb(''::text))
on conflict (key) do nothing;

-- =============================================================================
-- BOOTSTRAP THE FIRST SUPER ADMIN (run manually AFTER the person has signed up)
-- -----------------------------------------------------------------------------
-- 1. Create the account normally via the app (or Supabase Auth dashboard).
-- 2. The guard trigger guard_profile_role() blocks role changes for non-admins,
--    and the SQL Editor has no auth session (auth.uid() is null), so you must
--    temporarily disable that trigger for this one-time promotion:
--
--   alter table public.profiles disable trigger trg_guard_profile_role;
--
--   update public.profiles
--   set role = 'super_admin'
--   where id = (select id from auth.users where email = 'admin@umkmpanjalu.web.id');
--
--   alter table public.profiles enable trigger trg_guard_profile_role;
--
-- There is intentionally no self-service path to become an admin.
-- =============================================================================
