-- =============================================================================
-- UMKM Panjalu — 0003_rls.sql
-- Row Level Security. RLS is the real authorization gate; table GRANTs are
-- broad and rows are filtered by the policies below.
-- =============================================================================

-- Base privileges (RLS restricts the actual rows). Supabase usually sets these
-- via default privileges, but we make them explicit for portability.
grant usage on schema public to anon, authenticated;

grant select on public.categories, public.pages, public.site_settings,
                 public.sellers, public.products, public.product_images
  to anon, authenticated;

grant select, update, insert, delete on public.profiles       to authenticated;
grant insert, update, delete on public.sellers                to authenticated;
grant insert, update, delete on public.products               to authenticated;
grant insert, update, delete on public.product_images         to authenticated;
grant insert, update, delete on public.categories             to authenticated;
grant insert, update, delete on public.pages                  to authenticated;
grant insert, update, delete on public.site_settings          to authenticated;

alter table public.profiles       enable row level security;
alter table public.sellers        enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.categories     enable row level security;
alter table public.pages          enable row level security;
alter table public.site_settings  enable row level security;

-- ---------------------------------------------------------------- profiles ---
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());   -- role change blocked by guard_profile_role()

drop policy if exists profiles_admin_insert on public.profiles;
create policy profiles_admin_insert on public.profiles for insert to authenticated
  with check (public.is_admin());

drop policy if exists profiles_admin_delete on public.profiles;
create policy profiles_admin_delete on public.profiles for delete to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------- sellers ---
-- Public sees only active stores; owner sees own; admin sees all.
drop policy if exists sellers_select on public.sellers;
create policy sellers_select on public.sellers for select to anon, authenticated
  using (status = 'active' or profile_id = auth.uid() or public.is_admin());

-- Self-registration: can only insert own row and only as 'pending'.
drop policy if exists sellers_insert on public.sellers;
create policy sellers_insert on public.sellers for insert to authenticated
  with check (profile_id = auth.uid() and status = 'pending');

drop policy if exists sellers_update on public.sellers;
create policy sellers_update on public.sellers for update to authenticated
  using (profile_id = auth.uid() or public.is_admin())
  with check (profile_id = auth.uid() or public.is_admin());  -- status change blocked by guard_seller_status()

drop policy if exists sellers_delete on public.sellers;
create policy sellers_delete on public.sellers for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------- products ---
drop policy if exists products_select on public.products;
create policy products_select on public.products for select to anon, authenticated
  using (
    (
      status_moderasi = 'aktif'
      and is_active
      and not is_hidden_by_admin
      and exists (select 1 from public.sellers s
                  where s.id = products.seller_id and s.status = 'active')
    )
    or public.owns_seller(seller_id)
    or public.is_admin()
  );

drop policy if exists products_insert on public.products;
create policy products_insert on public.products for insert to authenticated
  with check (public.owns_seller(seller_id));   -- moderation status constrained by guard_product_moderation()

drop policy if exists products_update on public.products;
create policy products_update on public.products for update to authenticated
  using (public.owns_seller(seller_id) or public.is_admin())
  with check (public.owns_seller(seller_id) or public.is_admin());

drop policy if exists products_delete on public.products;
create policy products_delete on public.products for delete to authenticated
  using (public.owns_seller(seller_id) or public.is_admin());

-- ---------------------------------------------------------- product_images ---
drop policy if exists product_images_select on public.product_images;
create policy product_images_select on public.product_images for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      join public.sellers s on s.id = p.seller_id
      where p.id = product_images.product_id
        and (
          (p.status_moderasi = 'aktif' and p.is_active and not p.is_hidden_by_admin and s.status = 'active')
          or s.profile_id = auth.uid()
        )
    )
    or public.is_admin()
  );

drop policy if exists product_images_write on public.product_images;
create policy product_images_write on public.product_images for all to authenticated
  using (
    exists (select 1 from public.products p join public.sellers s on s.id = p.seller_id
            where p.id = product_images.product_id and s.profile_id = auth.uid())
    or public.is_admin()
  )
  with check (
    exists (select 1 from public.products p join public.sellers s on s.id = p.seller_id
            where p.id = product_images.product_id and s.profile_id = auth.uid())
    or public.is_admin()
  );

-- -------------------------------------------------------- categories/pages ---
drop policy if exists categories_select on public.categories;
create policy categories_select on public.categories for select to anon, authenticated using (true);
drop policy if exists categories_write on public.categories;
create policy categories_write on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists pages_select on public.pages;
create policy pages_select on public.pages for select to anon, authenticated using (true);
drop policy if exists pages_write on public.pages;
create policy pages_write on public.pages for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists site_settings_select on public.site_settings;
create policy site_settings_select on public.site_settings for select to anon, authenticated using (true);
drop policy if exists site_settings_write on public.site_settings;
create policy site_settings_write on public.site_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
