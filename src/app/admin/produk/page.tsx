import Link from "next/link";
import Image from "next/image";
import { ImageOff, PackageCheck, ExternalLink, Eye, MessageCircle, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/panel-ui";
import { EmptyState } from "@/components/empty-state";
import { ProductStatusBadge, StockBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmButton } from "@/components/confirm-button";
import { hargaLabel, storagePublicUrl, formatDate, cn } from "@/lib/utils";
import type { Product, ProductImage } from "@/lib/types";
import {
  approveProductAction,
  rejectProductAction,
  toggleHideProductAction,
  adminDeleteProductAction,
} from "@/app/actions/admin";

type Row = Product & {
  seller: { nama_usaha: string; slug: string } | null;
  category: { nama: string } | null;
  images: ProductImage[];
};

const TABS = [
  { value: "menunggu_review", label: "Menunggu Review" },
  { value: "", label: "Semua" },
  { value: "aktif", label: "Tayang" },
  { value: "ditolak", label: "Ditolak" },
];

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const status = str((await searchParams).status);
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("*, seller:sellers(nama_usaha,slug), category:categories(nama), images:product_images(path,is_primary,urutan)")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status_moderasi", status);
  const { data } = await query;
  const products = (data as unknown as Row[]) ?? [];

  return (
    <div>
      <PageHeader title="Moderasi Produk" description="Tinjau produk baru dan kelola yang sudah tayang." />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={t.value ? `/admin/produk?status=${t.value}` : "/admin/produk"}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              status === t.value ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/70 hover:bg-border",
            )}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <EmptyState icon={PackageCheck} title="Tidak ada produk" description="Belum ada produk pada filter ini." />
      ) : (
        <div className="space-y-3">
          {products.map((p) => {
            const primary = [...(p.images ?? [])].sort(
              (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.urutan - b.urutan,
            )[0];
            const src = storagePublicUrl("product-images", primary?.path);
            return (
              <Panel key={p.id} className="p-4">
                <div className="flex gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {src ? (
                      <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-muted-foreground">
                        <ImageOff className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-foreground">{p.nama_produk}</h3>
                        <p className="text-sm text-muted-foreground">
                          {hargaLabel(p.harga)}
                          {p.category ? ` · ${p.category.nama}` : ""}
                        </p>
                        {p.seller && (
                          <Link href={`/toko/${p.seller.slug}`} className="text-xs text-muted-foreground hover:text-primary">
                            oleh {p.seller.nama_usaha}
                          </Link>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ProductStatusBadge status={p.status_moderasi} />
                        <StockBadge status={p.status_stok} />
                        {p.is_hidden_by_admin && <Badge tone="danger">Disembunyikan</Badge>}
                      </div>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">Dikirim {formatDate(p.created_at)}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Eye className="h-3.5 w-3.5" /> {p.jumlah_views}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MessageCircle className="h-3.5 w-3.5" /> {p.jumlah_klik_wa}
                      </span>

                      <div className="ml-auto flex flex-wrap items-center gap-1.5">
                        {p.status_moderasi !== "aktif" && (
                          <form action={approveProductAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <Button type="submit" size="sm">Setujui</Button>
                          </form>
                        )}
                        {p.status_moderasi === "aktif" && (
                          <form action={toggleHideProductAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="next" value={(!p.is_hidden_by_admin).toString()} />
                            <button type="submit" className={buttonVariants({ variant: "outline", size: "sm" })}>
                              <EyeOff className="h-3.5 w-3.5" /> {p.is_hidden_by_admin ? "Tampilkan" : "Sembunyikan"}
                            </button>
                          </form>
                        )}
                        <Link href={`/produk/${p.slug}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
                          <ExternalLink className="h-3.5 w-3.5" /> Lihat
                        </Link>
                        <form action={adminDeleteProductAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <ConfirmButton
                            confirmText={`Hapus permanen "${p.nama_produk}"?`}
                            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-destructive hover:bg-destructive/10")}
                          >
                            Hapus
                          </ConfirmButton>
                        </form>
                      </div>
                    </div>

                    {p.status_moderasi !== "ditolak" && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm font-medium text-destructive">Tolak produk…</summary>
                        <form action={rejectProductAction} className="mt-2 space-y-2">
                          <input type="hidden" name="id" value={p.id} />
                          <Textarea name="alasan" rows={2} placeholder="Alasan penolakan (dilihat penjual)" required />
                          <Button type="submit" variant="destructive" size="sm">Konfirmasi tolak</Button>
                        </form>
                      </details>
                    )}
                    {p.status_moderasi === "ditolak" && p.alasan_reject && (
                      <p className="mt-2 text-sm text-destructive">Alasan: {p.alasan_reject}</p>
                    )}
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
