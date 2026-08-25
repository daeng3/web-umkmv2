"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { Store } from "lucide-react";
import { updateSellerProfileAction } from "@/app/actions/seller";
import type { FormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import type { Category, Seller } from "@/lib/types";
import { storagePublicUrl } from "@/lib/utils";

export function ProfileForm({
  seller,
  categories,
  defaultTemplate,
}: {
  seller: Seller;
  categories: Category[];
  defaultTemplate: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(updateSellerProfileAction, {});
  const [logoPreview, setLogoPreview] = useState<string | null>(storagePublicUrl("seller-logos", seller.logo_url));
  const err = state.fieldErrors ?? {};
  const medsos = seller.medsos ?? {};

  return (
    <form action={formAction} className="space-y-6">
      {state.ok && <Alert tone="success">{state.message}</Alert>}
      {state.error && <Alert tone="error">{state.error}</Alert>}

      <div className="flex items-center gap-5">
        <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary/10 text-primary">
          {logoPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoPreview} alt="Logo toko" className="h-full w-full object-cover" />
          ) : (
            <Store className="h-8 w-8" />
          )}
        </span>
        <div>
          <label htmlFor="logo" className="mb-1.5 block text-sm font-medium text-foreground">
            Logo / foto toko
          </label>
          <input
            id="logo"
            name="logo"
            type="file"
            accept="image/*"
            className="block text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-primary hover:file:bg-primary/15"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setLogoPreview(URL.createObjectURL(f));
            }}
          />
          <p className="mt-1 text-xs text-muted-foreground">Format gambar, maks. 3 MB.</p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nama usaha" htmlFor="nama_usaha" error={err.nama_usaha} required>
          <Input id="nama_usaha" name="nama_usaha" defaultValue={seller.nama_usaha} required />
        </Field>
        <Field label="Kategori usaha" htmlFor="kategori_usaha_id" error={err.kategori_usaha_id} required>
          <Select id="kategori_usaha_id" name="kategori_usaha_id" defaultValue={seller.kategori_usaha_id ?? ""} required>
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

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nomor WhatsApp" htmlFor="nomor_whatsapp" error={err.nomor_whatsapp} hint="Dipakai pembeli untuk memesan" required>
          <Input id="nomor_whatsapp" name="nomor_whatsapp" defaultValue={seller.nomor_whatsapp} inputMode="tel" required />
        </Field>
        <Field label="Jam operasional" htmlFor="jam_operasional" hint="mis. Senin–Sabtu, 08.00–17.00">
          <Input id="jam_operasional" name="jam_operasional" defaultValue={seller.jam_operasional ?? ""} />
        </Field>
      </div>

      <Field label="Wilayah (publik)" htmlFor="wilayah" error={err.wilayah} hint="Ditampilkan di profil toko" required>
        <Input id="wilayah" name="wilayah" defaultValue={seller.wilayah ?? ""} required />
      </Field>

      <Field label="Alamat lengkap (privat)" htmlFor="alamat" hint="Hanya untuk admin — TIDAK ditampilkan ke publik.">
        <Input id="alamat" name="alamat" defaultValue={seller.alamat ?? ""} />
      </Field>

      <Field label="Deskripsi usaha" htmlFor="deskripsi">
        <Textarea id="deskripsi" name="deskripsi" rows={4} defaultValue={seller.deskripsi ?? ""} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Instagram (URL)" htmlFor="instagram">
          <Input id="instagram" name="instagram" defaultValue={medsos.instagram ?? ""} placeholder="https://instagram.com/…" />
        </Field>
        <Field label="Facebook (URL)" htmlFor="facebook">
          <Input id="facebook" name="facebook" defaultValue={medsos.facebook ?? ""} placeholder="https://facebook.com/…" />
        </Field>
        <Field label="TikTok (URL)" htmlFor="tiktok">
          <Input id="tiktok" name="tiktok" defaultValue={medsos.tiktok ?? ""} placeholder="https://tiktok.com/@…" />
        </Field>
      </div>

      <Field
        label="Template pesan WhatsApp"
        htmlFor="template_pesan_whatsapp"
        hint="Placeholder: {nama_produk}, {harga}, {nama_toko}. Kosongkan untuk memakai template default."
      >
        <Textarea
          id="template_pesan_whatsapp"
          name="template_pesan_whatsapp"
          rows={3}
          defaultValue={seller.template_pesan_whatsapp ?? ""}
          placeholder={defaultTemplate}
        />
      </Field>

      <div className="border-t border-border pt-5">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Menyimpan…" : "Simpan Profil"}
        </Button>
      </div>
    </form>
  );
}
