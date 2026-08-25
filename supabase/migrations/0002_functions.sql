-- =============================================================================
-- UMKM Panjalu — 0002_functions.sql
-- Helper functions, triggers (updated_at, new-user, escalation guards),
-- and SECURITY DEFINER RPCs for public counters.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- is_admin(): true when the current auth user is a super_admin.
-- SECURITY DEFINER so it can read profiles without tripping profiles' own RLS
-- (avoids recursive policy evaluation).
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

-- -----------------------------------------------------------------------------
-- owns_seller(seller uuid): true when the current user owns that seller row.
-- -----------------------------------------------------------------------------
create or replace function public.owns_seller(seller uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.sellers s
    where s.id = seller and s.profile_id = auth.uid()
  );
$$;
revoke all on function public.owns_seller(uuid) from public;
grant execute on function public.owns_seller(uuid) to authenticated;

-- -----------------------------------------------------------------------------
-- generic updated_at trigger
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_categories_updated on public.categories;
create trigger trg_categories_updated before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_sellers_updated on public.sellers;
create trigger trg_sellers_updated before update on public.sellers
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_pages_updated on public.pages;
create trigger trg_pages_updated before update on public.pages
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- app_slugify(): minimal slug helper used by the new-user trigger.
-- -----------------------------------------------------------------------------
create or replace function public.app_slugify(txt text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(lower(coalesce(txt, '')), '[^a-z0-9]+', '-', 'g'));
$$;

-- -----------------------------------------------------------------------------
-- handle_new_user(): when an auth user is created, create their profile and —
-- if the signup carried store fields in user metadata — provision the seller
-- row (status 'pending') atomically. Running as SECURITY DEFINER means this
-- works even before email confirmation / without a client session.
-- The client can NEVER set role or seller status here (server-controlled).
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta        jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_nama_usaha text := nullif(meta ->> 'nama_usaha', '');
  v_slug      text;
  v_kat       uuid;
begin
  insert into public.profiles (id, role, nama_lengkap)
  values (
    new.id,
    'penjual',
    coalesce(meta ->> 'nama_lengkap', meta ->> 'full_name')
  )
  on conflict (id) do nothing;

  if v_nama_usaha is not null then
    v_slug := coalesce(nullif(left(public.app_slugify(v_nama_usaha), 40), ''), 'toko')
              || '-' || left(replace(new.id::text, '-', ''), 6);

    begin
      v_kat := nullif(meta ->> 'kategori_usaha_id', '')::uuid;
    exception when others then
      v_kat := null;
    end;

    insert into public.sellers (
      profile_id, nama_usaha, slug, nomor_whatsapp, wilayah,
      kategori_usaha_id, deskripsi, alamat, status
    )
    values (
      new.id,
      v_nama_usaha,
      v_slug,
      coalesce(meta ->> 'nomor_whatsapp', ''),
      nullif(meta ->> 'wilayah', ''),
      v_kat,
      nullif(meta ->> 'deskripsi', ''),
      nullif(meta ->> 'alamat', ''),
      'pending'
    )
    on conflict (profile_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Escalation guards (defense in depth on top of RLS)
-- -----------------------------------------------------------------------------

-- A non-admin may not change their own role.
create or replace function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Tidak diizinkan mengubah role akun.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_role on public.profiles;
create trigger trg_guard_profile_role before update on public.profiles
  for each row execute function public.guard_profile_role();

-- A non-admin may not approve/suspend/reject their own seller account.
create or replace function public.guard_seller_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  -- Permit ONLY the self re-application transition: rejected -> pending
  -- (clearing the rejection reason). Everything else is admin-only.
  if old.status = 'rejected' and new.status = 'pending' then
    return new;
  end if;

  if new.status is distinct from old.status then
    raise exception 'Status akun penjual hanya dapat diubah oleh admin.';
  end if;
  if new.alasan_reject is distinct from old.alasan_reject then
    raise exception 'Alasan penolakan hanya dapat diubah oleh admin.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_seller_status on public.sellers;
create trigger trg_guard_seller_status before update on public.sellers
  for each row execute function public.guard_seller_status();

-- A non-admin may not self-approve products or toggle the admin hide flag.
-- On insert they may only create draft / menunggu_review products.
create or replace function public.guard_product_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.status_moderasi not in ('draft', 'menunggu_review') then
      raise exception 'Produk baru hanya boleh berstatus draft atau menunggu_review.';
    end if;
    if new.is_hidden_by_admin then
      raise exception 'Tidak diizinkan mengatur is_hidden_by_admin.';
    end if;
  else -- UPDATE
    if new.status_moderasi is distinct from old.status_moderasi
       and new.status_moderasi in ('aktif', 'ditolak') then
      raise exception 'Penjual tidak dapat menyetujui/menolak produknya sendiri.';
    end if;
    if new.is_hidden_by_admin is distinct from old.is_hidden_by_admin then
      raise exception 'Tidak diizinkan mengubah is_hidden_by_admin.';
    end if;
    -- NOTE: counters (jumlah_views/jumlah_klik_wa) are intentionally NOT reset
    -- here — the SECURITY DEFINER increment RPCs run this same trigger, and
    -- resetting would cancel their bump. Counters are non-sensitive vanity stats.
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_product_moderation on public.products;
create trigger trg_guard_product_moderation before insert or update on public.products
  for each row execute function public.guard_product_moderation();

-- -----------------------------------------------------------------------------
-- Public counter RPCs — the ONLY way anon users mutate products.
-- They bump a single counter and only for a currently-visible product.
-- -----------------------------------------------------------------------------
create or replace function public.increment_product_view(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.products p
  set jumlah_views = p.jumlah_views + 1
  from public.sellers s
  where p.id = p_id
    and p.seller_id = s.id
    and p.status_moderasi = 'aktif'
    and p.is_active
    and not p.is_hidden_by_admin
    and s.status = 'active';
$$;
revoke all on function public.increment_product_view(uuid) from public;
grant execute on function public.increment_product_view(uuid) to anon, authenticated;

create or replace function public.increment_product_wa_click(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.products p
  set jumlah_klik_wa = p.jumlah_klik_wa + 1
  from public.sellers s
  where p.id = p_id
    and p.seller_id = s.id
    and p.status_moderasi = 'aktif'
    and p.is_active
    and not p.is_hidden_by_admin
    and s.status = 'active';
$$;
revoke all on function public.increment_product_wa_click(uuid) from public;
grant execute on function public.increment_product_wa_click(uuid) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- reapply_seller(): let a REJECTED seller resubmit their account for review.
-- Bypasses guard_seller_status (which blocks self status changes) by running as
-- definer, but only ever moves rejected -> pending for the caller's own row.
-- -----------------------------------------------------------------------------
create or replace function public.reapply_seller()
returns void
language sql
security definer
set search_path = public
as $$
  update public.sellers
  set status = 'pending', alasan_reject = null
  where profile_id = auth.uid() and status = 'rejected';
$$;
revoke all on function public.reapply_seller() from public;
grant execute on function public.reapply_seller() to authenticated;
