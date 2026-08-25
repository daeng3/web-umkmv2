"use client";

import { useActionState } from "react";
import { updateSettingsAction } from "@/app/actions/admin";
import type { AdminFormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";

export type SettingsValues = {
  site_title: string;
  site_description: string;
  site_url: string;
  contact_email: string;
  contact_whatsapp: string;
  default_wa_template: string;
  og_image: string;
  instagram: string;
  facebook: string;
  tiktok: string;
};

export function SettingsForm({ values }: { values: SettingsValues }) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(updateSettingsAction, {});

  return (
    <form action={formAction} className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-card sm:p-6">
      {state.ok && <Alert tone="success">{state.message}</Alert>}
      {state.error && <Alert tone="error">{state.error}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Judul situs" htmlFor="site_title">
          <Input id="site_title" name="site_title" defaultValue={values.site_title} />
        </Field>
        <Field label="URL situs" htmlFor="site_url" hint="mis. https://umkmpanjalu.web.id">
          <Input id="site_url" name="site_url" defaultValue={values.site_url} />
        </Field>
      </div>

      <Field label="Deskripsi situs (SEO)" htmlFor="site_description">
        <Textarea id="site_description" name="site_description" rows={2} defaultValue={values.site_description} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email kontak" htmlFor="contact_email">
          <Input id="contact_email" name="contact_email" type="email" defaultValue={values.contact_email} />
        </Field>
        <Field label="WhatsApp resmi" htmlFor="contact_whatsapp" hint="mis. 0812xxxxxxx">
          <Input id="contact_whatsapp" name="contact_whatsapp" defaultValue={values.contact_whatsapp} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Instagram" htmlFor="instagram">
          <Input id="instagram" name="instagram" defaultValue={values.instagram} placeholder="URL" />
        </Field>
        <Field label="Facebook" htmlFor="facebook">
          <Input id="facebook" name="facebook" defaultValue={values.facebook} placeholder="URL" />
        </Field>
        <Field label="TikTok" htmlFor="tiktok">
          <Input id="tiktok" name="tiktok" defaultValue={values.tiktok} placeholder="URL" />
        </Field>
      </div>

      <Field
        label="Template pesan WhatsApp default"
        htmlFor="default_wa_template"
        hint="Placeholder: {nama_produk}, {harga}, {nama_toko}. Dipakai bila penjual belum mengatur template sendiri."
      >
        <Textarea id="default_wa_template" name="default_wa_template" rows={3} defaultValue={values.default_wa_template} />
      </Field>

      <Field label="OG Image (URL)" htmlFor="og_image" hint="Gambar pratinjau saat dibagikan ke media sosial">
        <Input id="og_image" name="og_image" defaultValue={values.og_image} />
      </Field>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan Pengaturan"}
      </Button>
    </form>
  );
}
