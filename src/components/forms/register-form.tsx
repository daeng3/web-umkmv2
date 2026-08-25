"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerSellerAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import type { Category } from "@/lib/types";

export function RegisterSellerForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(registerSellerAction, {});

  if (state.ok) {
    return (
      <Alert tone="success" title="Pendaftaran terkirim">
        {state.message}
        <div className="mt-3">
          <Link href="/login" className="font-semibold underline">
            Ke halaman masuk
          </Link>
        </div>
      </Alert>
    );
  }

  const err = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <Alert tone="error">{state.error}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama pemilik" htmlFor="nama_lengkap" error={err.nama_lengkap} required>
          <Input id="nama_lengkap" name="nama_lengkap" aria-invalid={!!err.nama_lengkap} required />
        </Field>
        <Field label="Nama usaha" htmlFor="nama_usaha" error={err.nama_usaha} required>
          <Input id="nama_usaha" name="nama_usaha" aria-invalid={!!err.nama_usaha} required />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="email" error={err.email} required>
          <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!err.email} required />
        </Field>
        <Field label="Password" htmlFor="password" error={err.password} hint="Minimal 8 karakter" required>
          <Input id="password" name="password" type="password" autoComplete="new-password" aria-invalid={!!err.password} required />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Nomor WhatsApp"
          htmlFor="nomor_whatsapp"
          error={err.nomor_whatsapp}
          hint="Contoh: 0812xxxxxxx — dipakai pembeli untuk memesan"
          required
        >
          <Input id="nomor_whatsapp" name="nomor_whatsapp" inputMode="tel" aria-invalid={!!err.nomor_whatsapp} required />
        </Field>
        <Field label="Kategori usaha" htmlFor="kategori_usaha_id" error={err.kategori_usaha_id} required>
          <Select id="kategori_usaha_id" name="kategori_usaha_id" defaultValue="" aria-invalid={!!err.kategori_usaha_id} required>
            <option value="" disabled>
              Pilih kategori…
            </option>
            {categories
              .filter((c) => !c.parent_id)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nama}
                </option>
              ))}
          </Select>
        </Field>
      </div>

      <Field
        label="Wilayah"
        htmlFor="wilayah"
        error={err.wilayah}
        hint="Ditampilkan publik. Mis. Desa/Kecamatan — tidak perlu alamat lengkap."
        required
      >
        <Input id="wilayah" name="wilayah" placeholder="mis. Panjalu, Ciamis" aria-invalid={!!err.wilayah} required />
      </Field>

      <Field
        label="Alamat lengkap (opsional)"
        htmlFor="alamat"
        error={err.alamat}
        hint="Hanya untuk keperluan verifikasi admin — TIDAK ditampilkan ke publik."
      >
        <Input id="alamat" name="alamat" />
      </Field>

      <Field label="Deskripsi singkat usaha (opsional)" htmlFor="deskripsi" error={err.deskripsi}>
        <Textarea id="deskripsi" name="deskripsi" rows={3} placeholder="Ceritakan singkat tentang usahamu…" />
      </Field>

      <p className="text-xs text-muted-foreground">
        Dengan mendaftar, kamu menyetujui{" "}
        <Link href="/syarat-ketentuan" className="underline">Syarat &amp; Ketentuan</Link> dan{" "}
        <Link href="/kebijakan-privasi" className="underline">Kebijakan Privasi</Link>. Akun akan ditinjau
        admin sebelum bisa menampilkan produk.
      </p>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Mendaftarkan…" : "Daftar sebagai Penjual"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
