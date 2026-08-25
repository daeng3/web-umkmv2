-- =============================================================================
-- UMKM Panjalu — 0004_storage.sql
-- Storage buckets + policies. Public read; writes restricted to the owner's
-- own "{seller_id}/..." folder so a seller can only touch their own files.
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('seller-logos', 'seller-logos', true)
on conflict (id) do nothing;

-- ------------------------------------------------------- product-images ------
drop policy if exists "product_images public read" on storage.objects;
create policy "product_images public read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product_images owner insert" on storage.objects;
create policy "product_images owner insert" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and (
      (storage.foldername(name))[1] in (select s.id::text from public.sellers s where s.profile_id = auth.uid())
      or public.is_admin()
    )
  );

drop policy if exists "product_images owner update" on storage.objects;
create policy "product_images owner update" on storage.objects for update to authenticated
  using (
    bucket_id = 'product-images'
    and (
      (storage.foldername(name))[1] in (select s.id::text from public.sellers s where s.profile_id = auth.uid())
      or public.is_admin()
    )
  );

drop policy if exists "product_images owner delete" on storage.objects;
create policy "product_images owner delete" on storage.objects for delete to authenticated
  using (
    bucket_id = 'product-images'
    and (
      (storage.foldername(name))[1] in (select s.id::text from public.sellers s where s.profile_id = auth.uid())
      or public.is_admin()
    )
  );

-- --------------------------------------------------------- seller-logos ------
drop policy if exists "seller_logos public read" on storage.objects;
create policy "seller_logos public read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'seller-logos');

drop policy if exists "seller_logos owner insert" on storage.objects;
create policy "seller_logos owner insert" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'seller-logos'
    and (
      (storage.foldername(name))[1] in (select s.id::text from public.sellers s where s.profile_id = auth.uid())
      or public.is_admin()
    )
  );

drop policy if exists "seller_logos owner update" on storage.objects;
create policy "seller_logos owner update" on storage.objects for update to authenticated
  using (
    bucket_id = 'seller-logos'
    and (
      (storage.foldername(name))[1] in (select s.id::text from public.sellers s where s.profile_id = auth.uid())
      or public.is_admin()
    )
  );

drop policy if exists "seller_logos owner delete" on storage.objects;
create policy "seller_logos owner delete" on storage.objects for delete to authenticated
  using (
    bucket_id = 'seller-logos'
    and (
      (storage.foldername(name))[1] in (select s.id::text from public.sellers s where s.profile_id = auth.uid())
      or public.is_admin()
    )
  );
