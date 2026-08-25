"use client";

import { useActionState } from "react";
import { updatePageAction } from "@/app/actions/admin";
import type { AdminFormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";

export function PageEditor({
  slug,
  title,
  body,
}: {
  slug: string;
  title: string;
  body: string;
}) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(updatePageAction, {});

  return (
    <form action={formAction} className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-card">
      <input type="hidden" name="slug" value={slug} />
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">/{slug}</span>
        {state.ok && <span className="text-xs font-medium text-success">Tersimpan ✓</span>}
      </div>
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <Field label="Judul" htmlFor={`title-${slug}`}>
        <Input id={`title-${slug}`} name="title" defaultValue={title} />
      </Field>
      <Field label="Isi konten" htmlFor={`body-${slug}`} hint="Pisahkan paragraf dengan baris kosong.">
        <Textarea id={`body-${slug}`} name="body" rows={6} defaultValue={body} />
      </Field>
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan halaman"}
      </Button>
    </form>
  );
}
