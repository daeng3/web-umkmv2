"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getMySeller } from "@/lib/auth";
import { productSchema, fieldErrors } from "@/lib/validations";
import { slugCandidate } from "@/lib/utils";
import { MAX_PRODUCT_IMAGES } from "@/lib/constants";
import type { FormState } from "@/lib/form-state";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function parseHarga(v: FormDataEntryValue | null): string | null {
  const s = typeof v === "string" ? v.replace(/[^\d]/g, "").trim() : "";
  return s === "" ? null : s;
}

async function uploadImages(
  supabase: SupabaseClient,
  sellerId: string,
  productId: string,
  files: File[],
  startOrder: number,
): Promise<{ product_id: string; path: string; urutan: number; is_primary: boolean }[]> {
  const rows: { product_id: string; path: string; urutan: number; is_primary: boolean }[] = [];
  let i = 0;
  for (const file of files) {
    if (!(file instanceof File) || file.size === 0) continue;
    if (!file.type.startsWith("image/") || file.size > MAX_IMAGE_BYTES) continue;
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${sellerId}/${productId}/${Date.now()}-${i}.${ext}`;
    const { error } = await supabase.storage
      .from("product-images")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (!error) {
      rows.push({ product_id: productId, path, urutan: startOrder + i, is_primary: false });
      i++;
    }
  }
  return rows;
}

/** Ensure exactly one primary image for a product (or none if it has none). */
async function fixPrimary(supabase: SupabaseClient, productId: string, preferredId?: string | null) {
  const { data } = await supabase
    .from("product_images")
    .select("id, urutan")
    .eq("product_id", productId)
    .order("urutan");
  const imgs = (data as { id: string }[]) ?? [];
  if (imgs.length === 0) return;
  const chosen = preferredId && imgs.some((im) => im.id === preferredId) ? preferredId : imgs[0].id;
  // Clear then set — the partial unique index tolerates the zero-primary interim.
  await supabase.from("product_images").update({ is_primary: false }).eq("product_id", productId);
  await supabase.from("product_images").update({ is_primary: true }).eq("id", chosen);
}

// ------------------------------------------------------------- create ------

export async function createProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const seller = await getMySeller();
  if (!seller) return { error: "Toko tidak ditemukan." };
  if (seller.status !== "active") return { error: "Akun tokomu belum aktif." };

  const parsed = productSchema.safeParse({
    nama_produk: formData.get("nama_produk"),
    category_id: formData.get("category_id"),
    deskripsi: formData.get("deskripsi"),
    harga: parseHarga(formData.get("harga")),
    status_stok: formData.get("status_stok"),
    aksi: formData.get("aksi") || "submit",
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;

  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (d.aksi === "submit" && files.length === 0)
    return { fieldErrors: { images: "Tambahkan minimal 1 foto produk." } };

  const supabase = await createClient();
  const status_moderasi = d.aksi === "draft" ? "draft" : "menunggu_review";

  // Insert with slug-collision retry.
  let productId: string | null = null;
  for (let attempt = 0; attempt < 6 && !productId; attempt++) {
    const { data, error } = await supabase
      .from("products")
      .insert({
        seller_id: seller.id,
        category_id: d.category_id,
        nama_produk: d.nama_produk,
        slug: slugCandidate(d.nama_produk, attempt),
        deskripsi: d.deskripsi || null,
        harga: d.harga ?? null,
        status_stok: d.status_stok,
        status_moderasi,
      })
      .select("id")
      .single();
    if (!error && data) productId = (data as { id: string }).id;
    else if (error && error.code !== "23505") return { error: "Gagal menyimpan produk. Coba lagi." };
  }
  if (!productId) return { error: "Gagal membuat slug unik. Coba ubah nama produk." };

  const rows = await uploadImages(supabase, seller.id, productId, files.slice(0, MAX_PRODUCT_IMAGES), 0);
  if (rows.length > 0) {
    await supabase.from("product_images").insert(rows);
    await fixPrimary(supabase, productId);
  }

  revalidatePath("/dashboard/produk");
  redirect("/dashboard/produk");
}

// ------------------------------------------------------------- update ------

export async function updateProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const seller = await getMySeller();
  if (!seller) return { error: "Toko tidak ditemukan." };

  const id = String(formData.get("id") || "");
  if (!id) return { error: "Produk tidak ditemukan." };

  const parsed = productSchema.safeParse({
    nama_produk: formData.get("nama_produk"),
    category_id: formData.get("category_id"),
    deskripsi: formData.get("deskripsi"),
    harga: parseHarga(formData.get("harga")),
    status_stok: formData.get("status_stok"),
    aksi: "submit",
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;

  const supabase = await createClient();

  // Current status decides re-moderation. Editing a live product sends it back
  // to review (safe default); drafts stay drafts.
  const { data: current } = await supabase
    .from("products")
    .select("status_moderasi")
    .eq("id", id)
    .single();
  const curStatus = (current as { status_moderasi?: string } | null)?.status_moderasi;
  const newStatus = curStatus === "draft" ? "draft" : "menunggu_review";

  const { error } = await supabase
    .from("products")
    .update({
      nama_produk: d.nama_produk,
      category_id: d.category_id,
      deskripsi: d.deskripsi || null,
      harga: d.harga ?? null,
      status_stok: d.status_stok,
      status_moderasi: newStatus,
      alasan_reject: newStatus === "menunggu_review" ? null : undefined,
    })
    .eq("id", id);
  if (error) return { error: "Gagal menyimpan perubahan. Coba lagi." };

  // Delete removed images (rows + storage objects).
  const removeIds = formData.getAll("remove_image").map(String).filter(Boolean);
  if (removeIds.length > 0) {
    const { data: toRemove } = await supabase
      .from("product_images")
      .select("id, path")
      .in("id", removeIds);
    const paths = (toRemove as { path: string }[] | null)?.map((r) => r.path) ?? [];
    if (paths.length) await supabase.storage.from("product-images").remove(paths);
    await supabase.from("product_images").delete().in("id", removeIds);
  }

  // Append new images (respecting the max count).
  const { count } = await supabase
    .from("product_images")
    .select("id", { count: "exact", head: true })
    .eq("product_id", id);
  const remaining = Math.max(0, MAX_PRODUCT_IMAGES - (count ?? 0));
  const files = formData
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, remaining);
  if (files.length > 0) {
    const rows = await uploadImages(supabase, seller.id, id, files, count ?? 0);
    if (rows.length) await supabase.from("product_images").insert(rows);
  }

  await fixPrimary(supabase, id, String(formData.get("primary_image") || "") || null);

  revalidatePath("/dashboard/produk");
  redirect("/dashboard/produk");
}

// ----------------------------------------------------- small mutations ------

export async function deleteProductAction(formData: FormData): Promise<void> {
  const seller = await getMySeller();
  const id = String(formData.get("id") || "");
  if (!seller || !id) return;
  const supabase = await createClient();
  // Remove storage objects under this product folder (best-effort).
  const { data: list } = await supabase.storage
    .from("product-images")
    .list(`${seller.id}/${id}`);
  if (list && list.length) {
    await supabase.storage
      .from("product-images")
      .remove(list.map((o) => `${seller.id}/${id}/${o.name}`));
  }
  await supabase.from("products").delete().eq("id", id);
  revalidatePath("/dashboard/produk");
}

export async function toggleProductActiveAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") || "");
  const next = String(formData.get("next")) === "true";
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("products").update({ is_active: next }).eq("id", id);
  revalidatePath("/dashboard/produk");
}

export async function submitDraftAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") || "");
  if (!id) return;
  const supabase = await createClient();
  await supabase
    .from("products")
    .update({ status_moderasi: "menunggu_review", alasan_reject: null })
    .eq("id", id);
  revalidatePath("/dashboard/produk");
}
