import { z } from "zod";
import { normalizeWhatsapp } from "@/lib/utils";

const waField = z
  .string()
  .min(1, "Nomor WhatsApp wajib diisi")
  .refine((v) => normalizeWhatsapp(v) !== null, {
    message: "Nomor WhatsApp tidak valid (contoh: 0812xxxxxxx)",
  });

export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const registerSellerSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  nama_lengkap: z.string().min(2, "Nama pemilik wajib diisi"),
  nama_usaha: z.string().min(2, "Nama usaha wajib diisi").max(120),
  nomor_whatsapp: waField,
  kategori_usaha_id: z.string().uuid("Pilih kategori usaha"),
  wilayah: z.string().min(2, "Wilayah wajib diisi").max(120),
  deskripsi: z.string().max(1000).optional().or(z.literal("")),
  alamat: z.string().max(300).optional().or(z.literal("")),
});

export const sellerProfileSchema = z.object({
  nama_usaha: z.string().min(2, "Nama usaha wajib diisi").max(120),
  deskripsi: z.string().max(2000).optional().or(z.literal("")),
  nomor_whatsapp: waField,
  wilayah: z.string().min(2, "Wilayah wajib diisi").max(120),
  alamat: z.string().max(300).optional().or(z.literal("")),
  kategori_usaha_id: z.string().uuid("Pilih kategori usaha"),
  jam_operasional: z.string().max(200).optional().or(z.literal("")),
  instagram: z.string().max(200).optional().or(z.literal("")),
  facebook: z.string().max(200).optional().or(z.literal("")),
  tiktok: z.string().max(200).optional().or(z.literal("")),
  template_pesan_whatsapp: z.string().max(600).optional().or(z.literal("")),
});

export const productSchema = z.object({
  nama_produk: z.string().min(2, "Nama produk wajib diisi").max(160),
  category_id: z.string().uuid("Pilih kategori produk"),
  deskripsi: z.string().max(4000).optional().or(z.literal("")),
  harga: z
    .union([z.null(), z.coerce.number().int().min(0, "Harga tidak boleh negatif").max(9_999_999_999)])
    .optional(),
  status_stok: z.enum(["tersedia", "habis", "pre_order"]),
  // "" (save as draft) or "submit" (kirim untuk review)
  aksi: z.enum(["draft", "submit"]).default("submit"),
});

export type RegisterSellerInput = z.infer<typeof registerSellerSchema>;
export type SellerProfileInput = z.infer<typeof sellerProfileSchema>;
export type ProductInput = z.infer<typeof productSchema>;

/** Flatten a ZodError into { field: message } for form rendering. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
