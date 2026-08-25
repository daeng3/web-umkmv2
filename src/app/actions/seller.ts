"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getMySeller } from "@/lib/auth";
import { sellerProfileSchema, fieldErrors } from "@/lib/validations";
import { normalizeWhatsapp } from "@/lib/utils";
import type { FormState } from "@/lib/form-state";

const MAX_LOGO_BYTES = 3 * 1024 * 1024;

export async function updateSellerProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const seller = await getMySeller();
  if (!seller) return { error: "Toko tidak ditemukan." };

  const parsed = sellerProfileSchema.safeParse({
    nama_usaha: formData.get("nama_usaha"),
    deskripsi: formData.get("deskripsi"),
    nomor_whatsapp: formData.get("nomor_whatsapp"),
    wilayah: formData.get("wilayah"),
    alamat: formData.get("alamat"),
    kategori_usaha_id: formData.get("kategori_usaha_id"),
    jam_operasional: formData.get("jam_operasional"),
    instagram: formData.get("instagram"),
    facebook: formData.get("facebook"),
    tiktok: formData.get("tiktok"),
    template_pesan_whatsapp: formData.get("template_pesan_whatsapp"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const d = parsed.data;

  const supabase = await createClient();

  // Optional logo upload -> seller-logos/{seller_id}/...
  let logo_url = seller.logo_url;
  const logo = formData.get("logo");
  if (logo instanceof File && logo.size > 0) {
    if (!logo.type.startsWith("image/")) return { error: "File logo harus berupa gambar." };
    if (logo.size > MAX_LOGO_BYTES) return { error: "Ukuran logo maksimal 3 MB." };
    const ext = (logo.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${seller.id}/logo-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("seller-logos")
      .upload(path, logo, { contentType: logo.type, upsert: true });
    if (upErr) return { error: "Gagal mengunggah logo. Coba lagi." };
    logo_url = path;
  }

  const { error } = await supabase
    .from("sellers")
    .update({
      nama_usaha: d.nama_usaha,
      deskripsi: d.deskripsi || null,
      nomor_whatsapp: normalizeWhatsapp(d.nomor_whatsapp)!,
      wilayah: d.wilayah,
      alamat: d.alamat || null,
      kategori_usaha_id: d.kategori_usaha_id,
      jam_operasional: d.jam_operasional || null,
      template_pesan_whatsapp: d.template_pesan_whatsapp || null,
      medsos: {
        instagram: d.instagram || "",
        facebook: d.facebook || "",
        tiktok: d.tiktok || "",
      },
      logo_url,
    })
    .eq("id", seller.id);

  if (error) return { error: "Gagal menyimpan profil. Coba lagi." };

  revalidatePath("/dashboard/profil");
  revalidatePath(`/toko/${seller.slug}`);
  return { ok: true, message: "Profil toko berhasil disimpan." };
}

export async function reapplyAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc("reapply_seller");
  revalidatePath("/dashboard");
}
