-- =============================================================================
-- UMKM Panjalu — 0001_schema.sql
-- Extensions, enums, tables, indexes.
-- Apply order: 0001 -> 0002 -> 0003 -> 0004 -> 0005
-- =============================================================================

create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "pg_trgm";     -- trigram index for product search

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('super_admin', 'penjual');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.seller_status as enum ('pending', 'active', 'suspended', 'rejected');
exception when duplicate_object then null; end $$;

-- Moderation lifecycle only. Visibility overrides are booleans (is_active,
-- is_hidden_by_admin) so we never overwrite/lose the moderation state.
do $$ begin
  create type public.product_moderation as enum ('draft', 'menunggu_review', 'aktif', 'ditolak');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.stock_status as enum ('tersedia', 'habis', 'pre_order');
exception when duplicate_object then null; end $$;

-- -----------------------------------------------------------------------------
-- categories  (master data, managed by super admin; supports sub-categories)
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  nama       text not null,
  slug       text not null unique,
  parent_id  uuid references public.categories(id) on delete set null,
  urutan     int  not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- profiles  (1:1 with auth.users; holds role + private owner name)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  role         public.user_role not null default 'penjual',
  nama_lengkap text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- sellers  (store profile; 1:1 with a profile whose role = 'penjual')
-- -----------------------------------------------------------------------------
create table if not exists public.sellers (
  id                       uuid primary key default gen_random_uuid(),
  profile_id               uuid not null unique references public.profiles(id) on delete cascade,
  nama_usaha               text not null,
  slug                     text not null unique,
  deskripsi                text,
  logo_url                 text,
  nomor_whatsapp           text not null,          -- stored normalized: 62xxxxxxxxxx (digits only)
  alamat                   text,                    -- PRIVATE: full address, never shown publicly
  wilayah                  text,                    -- PUBLIC: region label
  kategori_usaha_id        uuid references public.categories(id) on delete set null,
  medsos                   jsonb not null default '{}'::jsonb,  -- {instagram, facebook, ...}
  jam_operasional          text,
  template_pesan_whatsapp  text,                    -- null => fall back to global default template
  status                   public.seller_status not null default 'pending',
  alasan_reject            text,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create index if not exists sellers_status_idx        on public.sellers (status);
create index if not exists sellers_kategori_idx       on public.sellers (kategori_usaha_id);
create index if not exists sellers_wilayah_idx        on public.sellers (wilayah);

-- -----------------------------------------------------------------------------
-- products
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id                 uuid primary key default gen_random_uuid(),
  seller_id          uuid not null references public.sellers(id) on delete cascade,
  category_id        uuid not null references public.categories(id) on delete restrict,
  nama_produk        text not null,
  slug               text not null unique,
  deskripsi          text,
  harga              bigint,                          -- Rupiah (integer); null => "Hubungi untuk Harga"
  status_stok        public.stock_status      not null default 'tersedia',
  status_moderasi    public.product_moderation not null default 'menunggu_review',
  is_active          boolean not null default true,   -- seller's own publish/pause toggle
  is_hidden_by_admin boolean not null default false,  -- admin temporary hide (reversible)
  alasan_reject      text,
  jumlah_views       int not null default 0,
  jumlah_klik_wa     int not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint harga_non_negative check (harga is null or harga >= 0)
);

create index if not exists products_seller_idx     on public.products (seller_id);
create index if not exists products_category_idx   on public.products (category_id);
create index if not exists products_moderasi_idx   on public.products (status_moderasi);
create index if not exists products_created_idx    on public.products (created_at desc);
-- Fast public catalog reads: only rows that can ever be public.
create index if not exists products_public_idx      on public.products (created_at desc)
  where status_moderasi = 'aktif' and is_active and not is_hidden_by_admin;
-- Trigram index for name search (ILIKE %term%).
create index if not exists products_nama_trgm_idx   on public.products using gin (nama_produk gin_trgm_ops);

-- -----------------------------------------------------------------------------
-- product_images  (multi-photo; exactly one primary enforced by partial index)
-- -----------------------------------------------------------------------------
create table if not exists public.product_images (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  path       text not null,               -- object key within the 'product-images' bucket
  is_primary boolean not null default false,
  urutan     int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists product_images_product_idx on public.product_images (product_id, urutan);
-- At most one primary image per product.
create unique index if not exists product_images_one_primary_idx
  on public.product_images (product_id) where is_primary;

-- -----------------------------------------------------------------------------
-- pages  (editable static content: tentang, syarat-ketentuan, ...)
-- -----------------------------------------------------------------------------
create table if not exists public.pages (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  title      text not null,
  body       text,                         -- markdown/plain text
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- site_settings  (key/value store for SEO, contact, socials, default template)
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
