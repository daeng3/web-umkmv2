"use client";

import { useActionState, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { UploadCloud, X, Star, Trash2 } from "lucide-react";
import type { FormState } from "@/lib/form-state";
import type { Category } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { STOCK_OPTIONS, MAX_PRODUCT_IMAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Initial = {
  id: string;
  nama_produk: string;
  category_id: string;
  harga: number | null;
  status_stok: string;
  deskripsi: string | null;
};

export function ProductForm({
  mode,
  categories,
  action,
  initial,
  existingImages = [],
}: {
  mode: "create" | "edit";
  categories: Category[];
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  initial?: Initial;
  existingImages?: { id: string; url: string; is_primary: boolean }[];
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const [nego, setNego] = useState(initial ? initial.harga == null : false);
  const [previews, setPreviews] = useState<string[]>([]);
  const [primaryId, setPrimaryId] = useState<string>(
    existingImages.find((i) => i.is_primary)?.id ?? existingImages[0]?.id ?? "",
  );
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const fileRef = useRef<HTMLInputElement>(null);

  const keptCount = existingImages.filter((i) => !removed.has(i.id)).length;
  const remainingSlots = MAX_PRODUCT_IMAGES - keptCount;

  const err = state.fieldErrors ?? {};

  function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setPreviews(files.slice(0, remainingSlots).map((f) => URL.createObjectURL(f)));
  }

  function toggleRemoved(id: string) {
    setRemoved((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <form action={formAction} className="space-y-6">
      {state.error && <Alert tone="error">{state.error}</Alert>}
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Field label="Nama produk" htmlFor="nama_produk" error={err.nama_produk} required>
            <Input id="nama_produk" name="nama_produk" defaultValue={initial?.nama_produk} aria-invalid={!!err.nama_produk} required />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Kategori" htmlFor="category_id" error={err.category_id} required>
              <Select id="category_id" name="category_id" defaultValue={initial?.category_id ?? ""} required>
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

            <Field label="Status stok" htmlFor="status_stok" required>
              <Select id="status_stok" name="status_stok" defaultValue={initial?.status_stok ?? "tersedia"}>
                {STOCK_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Harga" htmlFor="harga" error={err.harga} hint="Kosongkan atau centang 'Hubungi untuk harga' bila harganya nego.">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Rp</span>
              <Input
                id="harga"
                name="harga"
                inputMode="numeric"
                defaultValue={initial?.harga ?? ""}
                disabled={nego}
                placeholder="25000"
                className={cn(nego && "opacity-50")}
              />
            </div>
            <label className="mt-2 inline-flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={nego} onChange={(e) => setNego(e.target.checked)} className="h-4 w-4 rounded border-input" />
              Hubungi untuk harga
            </label>
          </Field>

          <Field label="Deskripsi" htmlFor="deskripsi" error={err.deskripsi}>
            <Textarea id="deskripsi" name="deskripsi" rows={5} defaultValue={initial?.deskripsi ?? ""} placeholder="Bahan, ukuran, varian, cara pemesanan…" />
          </Field>
        </div>

        {/* Images */}
        <div className="space-y-4">
          <div>
            <p className="mb-1.5 block text-sm font-medium text-foreground">Foto produk</p>
            <p className="text-xs text-muted-foreground">Maks. {MAX_PRODUCT_IMAGES} foto, tiap foto ≤ 5 MB.</p>
          </div>

          {existingImages.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {existingImages.map((img) => {
                const isRemoved = removed.has(img.id);
                return (
                  <div
                    key={img.id}
                    className={cn(
                      "relative aspect-square overflow-hidden rounded-lg border-2",
                      isRemoved ? "border-destructive opacity-40" : primaryId === img.id ? "border-primary" : "border-border",
                    )}
                  >
                    <Image src={img.url} alt="" fill sizes="120px" className="object-cover" />
                    {isRemoved && <input type="hidden" name="remove_image" value={img.id} />}
                    <div className="absolute inset-x-0 bottom-0 flex justify-between bg-foreground/60 px-1 py-0.5">
                      <button
                        type="button"
                        title="Jadikan foto utama"
                        onClick={() => setPrimaryId(img.id)}
                        className={cn("rounded p-0.5 text-white", primaryId === img.id && "text-accent")}
                      >
                        <Star className="h-3.5 w-3.5" fill={primaryId === img.id ? "currentColor" : "none"} />
                      </button>
                      <button
                        type="button"
                        title={isRemoved ? "Batalkan hapus" : "Hapus foto"}
                        onClick={() => toggleRemoved(img.id)}
                        className="rounded p-0.5 text-white"
                      >
                        {isRemoved ? <X className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <input type="hidden" name="primary_image" value={primaryId} />

          <label
            htmlFor="images"
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input bg-muted/40 p-6 text-center transition-colors hover:border-primary hover:bg-muted"
          >
            <UploadCloud className="h-7 w-7 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Pilih foto</span>
            <span className="text-xs text-muted-foreground">
              {remainingSlots > 0 ? `Bisa tambah ${remainingSlots} foto lagi` : "Batas foto tercapai"}
            </span>
            <input
              ref={fileRef}
              id="images"
              name="images"
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={onPickFiles}
              disabled={remainingSlots <= 0}
            />
          </label>
          {err.images && <p className="text-xs font-medium text-destructive">{err.images}</p>}

          {previews.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {previews.map((src, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-lg border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        {mode === "create" ? (
          <>
            <Button type="submit" name="aksi" value="submit" size="lg" disabled={pending}>
              {pending ? "Menyimpan…" : "Kirim untuk review"}
            </Button>
            <Button type="submit" name="aksi" value="draft" variant="outline" size="lg" disabled={pending}>
              Simpan sebagai draft
            </Button>
          </>
        ) : (
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Menyimpan…" : "Simpan perubahan"}
          </Button>
        )}
        <Link href="/dashboard/produk" className="text-sm font-medium text-muted-foreground hover:text-foreground">
          Batal
        </Link>
      </div>

      {mode === "edit" && (
        <p className="text-xs text-muted-foreground">
          Menyimpan perubahan pada produk yang sudah tayang akan mengirimkannya kembali ke antrean review admin.
        </p>
      )}
    </form>
  );
}
