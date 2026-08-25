"use client";

import { useActionState, useRef, useEffect } from "react";
import { Plus } from "lucide-react";
import { createCategoryAction } from "@/app/actions/admin";
import type { AdminFormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import type { Category } from "@/lib/types";

export function CategoryAddForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(createCategoryAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form ref={formRef} action={formAction} className="rounded-xl border border-border bg-card p-4 shadow-card">
      {state.error && <Alert tone="error" className="mb-3">{state.error}</Alert>}
      {state.ok && <Alert tone="success" className="mb-3">{state.message}</Alert>}
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <label htmlFor="nama" className="sr-only">Nama kategori</label>
          <Input id="nama" name="nama" placeholder="Nama kategori baru" required />
        </div>
        <div>
          <label htmlFor="parent_id" className="sr-only">Induk kategori</label>
          <Select id="parent_id" name="parent_id" defaultValue="">
            <option value="">Tanpa induk (kategori utama)</option>
            {categories
              .filter((c) => !c.parent_id)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  Sub dari: {c.nama}
                </option>
              ))}
          </Select>
        </div>
        <Button type="submit" disabled={pending}>
          <Plus className="h-4 w-4" /> Tambah
        </Button>
      </div>
    </form>
  );
}
