"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, registerSellerSchema, fieldErrors } from "@/lib/validations";
import { normalizeWhatsapp } from "@/lib/utils";
import type { FormState } from "@/lib/form-state";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function safeNext(next: FormDataEntryValue | null): string | null {
  const v = typeof next === "string" ? next : "";
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  return null;
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Email atau password salah, atau email belum dikonfirmasi." };

  // Role-based destination.
  let dest = safeNext(formData.get("next")) ?? "/dashboard";
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if ((profile as { role?: string } | null)?.role === "super_admin") dest = "/admin";
  }
  redirect(dest);
}

export async function registerSellerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSellerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    nama_lengkap: formData.get("nama_lengkap"),
    nama_usaha: formData.get("nama_usaha"),
    nomor_whatsapp: formData.get("nomor_whatsapp"),
    kategori_usaha_id: formData.get("kategori_usaha_id"),
    wilayah: formData.get("wilayah"),
    deskripsi: formData.get("deskripsi"),
    alamat: formData.get("alamat"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const d = parsed.data;
  const wa = normalizeWhatsapp(d.nomor_whatsapp)!; // schema already validated

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: d.email,
    password: d.password,
    options: {
      emailRedirectTo: `${SITE_URL}/auth/callback?next=/dashboard`,
      data: {
        nama_lengkap: d.nama_lengkap,
        nama_usaha: d.nama_usaha,
        nomor_whatsapp: wa,
        kategori_usaha_id: d.kategori_usaha_id,
        wilayah: d.wilayah,
        deskripsi: d.deskripsi ?? "",
        alamat: d.alamat ?? "",
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes("already"))
      return { fieldErrors: { email: "Email ini sudah terdaftar. Silakan masuk." } };
    return { error: "Pendaftaran gagal. Coba lagi sebentar lagi." };
  }

  // Email confirmation OFF -> a session exists -> go straight to dashboard.
  if (data.session) redirect("/dashboard");

  // Email confirmation ON -> ask them to confirm.
  return {
    ok: true,
    message:
      "Pendaftaran berhasil! Cek email kamu untuk konfirmasi akun. Setelah itu, akunmu akan ditinjau admin sebelum bisa menampilkan produk.",
  };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
