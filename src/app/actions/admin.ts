"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getMyProfile } from "@/lib/auth";
import { slugCandidate } from "@/lib/utils";
import type { AdminFormState } from "@/lib/form-state";

async function isAdmin(): Promise<boolean> {
  const p = await getMyProfile();
  return p?.role === "super_admin";
}

// =============================================================== sellers ====

export async function approveSellerAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const supabase = await createClient();
  await supabase.from("sellers").update({ status: "active", alasan_reject: null }).eq("id", id);
  revalidatePath("/admin/penjual");
}

export async function rejectSellerAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const alasan = String(formData.get("alasan") || "").trim() || "Data tidak memenuhi ketentuan.";
  const supabase = await createClient();
  await supabase.from("sellers").update({ status: "rejected", alasan_reject: alasan }).eq("id", id);
  revalidatePath("/admin/penjual");
}

export async function suspendSellerAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const supabase = await createClient();
  await supabase.from("sellers").update({ status: "suspended" }).eq("id", id);
  revalidatePath("/admin/penjual");
}

export async function reactivateSellerAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const supabase = await createClient();
  await supabase.from("sellers").update({ status: "active" }).eq("id", id);
  revalidatePath("/admin/penjual");
}

// ============================================================== products ====

export async function approveProductAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const supabase = await createClient();
  await supabase.from("products").update({ status_moderasi: "aktif", alasan_reject: null }).eq("id", id);
  revalidatePath("/admin/produk");
}

export async function rejectProductAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const alasan = String(formData.get("alasan") || "").trim() || "Produk tidak memenuhi ketentuan.";
  const supabase = await createClient();
  await supabase.from("products").update({ status_moderasi: "ditolak", alasan_reject: alasan }).eq("id", id);
  revalidatePath("/admin/produk");
}

export async function toggleHideProductAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const next = String(formData.get("next")) === "true";
  const supabase = await createClient();
  await supabase.from("products").update({ is_hidden_by_admin: next }).eq("id", id);
  revalidatePath("/admin/produk");
}

export async function adminDeleteProductAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const supabase = await createClient();
  const { data: prod } = await supabase.from("products").select("seller_id").eq("id", id).single();
  const sellerId = (prod as { seller_id?: string } | null)?.seller_id;
  if (sellerId) {
    const { data: list } = await supabase.storage.from("product-images").list(`${sellerId}/${id}`);
    if (list?.length) {
      await supabase.storage
        .from("product-images")
        .remove(list.map((o) => `${sellerId}/${id}/${o.name}`));
    }
  }
  await supabase.from("products").delete().eq("id", id);
  revalidatePath("/admin/produk");
}

// ============================================================ categories ====

export async function createCategoryAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  if (!(await isAdmin())) return { error: "Tidak diizinkan." };
  const nama = String(formData.get("nama") || "").trim();
  if (nama.length < 2) return { error: "Nama kategori terlalu pendek." };
  const parent = String(formData.get("parent_id") || "") || null;
  const supabase = await createClient();

  for (let attempt = 0; attempt < 6; attempt++) {
    const { error } = await supabase
      .from("categories")
      .insert({ nama, slug: slugCandidate(nama, attempt), parent_id: parent });
    if (!error) {
      revalidatePath("/admin/kategori");
      return { ok: true, message: "Kategori ditambahkan." };
    }
    if (error.code !== "23505") return { error: "Gagal menambah kategori." };
  }
  return { error: "Gagal membuat slug unik." };
}

export async function renameCategoryAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const nama = String(formData.get("nama") || "").trim();
  if (!id || nama.length < 2) return;
  const supabase = await createClient();
  await supabase.from("categories").update({ nama }).eq("id", id);
  revalidatePath("/admin/kategori");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  if (!(await isAdmin())) return;
  const id = String(formData.get("id") || "");
  const supabase = await createClient();
  // Will fail (ON DELETE RESTRICT) if products still reference it — that's intentional.
  await supabase.from("categories").delete().eq("id", id);
  revalidatePath("/admin/kategori");
}

// ============================================================== settings ====

export async function updateSettingsAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  if (!(await isAdmin())) return { error: "Tidak diizinkan." };
  const supabase = await createClient();
  const g = (k: string) => String(formData.get(k) ?? "");

  const rows = [
    { key: "site_title", value: g("site_title") },
    { key: "site_description", value: g("site_description") },
    { key: "site_url", value: g("site_url") },
    { key: "contact_email", value: g("contact_email") },
    { key: "contact_whatsapp", value: g("contact_whatsapp") },
    { key: "default_wa_template", value: g("default_wa_template") },
    { key: "og_image", value: g("og_image") },
    {
      key: "social",
      value: { instagram: g("instagram"), facebook: g("facebook"), tiktok: g("tiktok") },
    },
  ];

  const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
  if (error) return { error: "Gagal menyimpan pengaturan." };

  revalidatePath("/", "layout");
  return { ok: true, message: "Pengaturan disimpan." };
}

export async function updatePageAction(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  if (!(await isAdmin())) return { error: "Tidak diizinkan." };
  const slug = String(formData.get("slug") || "");
  const title = String(formData.get("title") || "").trim();
  const body = String(formData.get("body") || "");
  if (!slug || title.length < 2) return { error: "Judul halaman wajib diisi." };

  const supabase = await createClient();
  const { error } = await supabase.from("pages").upsert({ slug, title, body }, { onConflict: "slug" });
  if (error) return { error: "Gagal menyimpan halaman." };

  revalidatePath(`/${slug}`);
  return { ok: true, message: `Halaman "${title}" disimpan.` };
}
