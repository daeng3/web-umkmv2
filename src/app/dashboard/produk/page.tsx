import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, Trash2, Eye, MessageCircle, Send, EyeOff, ImageOff, PackagePlus } from "lucide-react";
import { getMySeller } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/panel-ui";
import { EmptyState } from "@/components/empty-state";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ProductStatusBadge, StockBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmButton } from "@/components/confirm-button";
import { hargaLabel, storagePublicUrl, cn } from "@/lib/utils";
import { deleteProductAction, toggleProductActiveAction, submitDraftAction } from "@/app/actions/product";
import type { Product, ProductImage } from "@/lib/types";

type Row = Product & { category: { nama: string } | null; images: ProductImage[] };

export default async function SellerProductsPage() {
  const seller = await getMySeller();
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, category:categories(nama), images:product_images(path,is_primary,urutan)")
    .eq("seller_id", seller!.id)
    .order("created_at", { ascending: false });
  const products = (data as unknown as Row[]) ?? [];

  return (
    <div>
      <PageHeader
        title="Produk"
        description="Kelola semua produk tokomu."
        action={
          <Link href="/dashboard/produk/tambah" className={buttonVariants()}>
            <Plus className="h-4 w-4" /> Tambah Produk
          </Link>
        }
      />

      {products.length === 0 ? (
        <EmptyState
          icon={PackagePlus}
          title="Belum ada produk"
          description="Tambahkan produk pertamamu. Setelah disetujui admin, produk akan tayang di katalog."
          action={
            <Link href="/dashboard/produk/tambah" className={buttonVariants()}>
              <Plus className="h-4 w-4" /> Tambah Produk
            </Link>
          }
        />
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
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ProductStatusBadge status={p.status_moderasi} />
                        <StockBadge status={p.status_stok} />
                        {!p.is_active && <Badge tone="neutral">Disembunyikan olehmu</Badge>}
                        {p.is_hidden_by_admin && <Badge tone="danger">Disembunyikan admin</Badge>}
                      </div>
                    </div>

                    {p.status_moderasi === "ditolak" && p.alasan_reject && (
                      <Alert tone="error" className="mt-2">
                        <span className="font-semibold">Ditolak:</span> {p.alasan_reject}
                      </Alert>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Eye className="h-3.5 w-3.5" /> {p.jumlah_views}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MessageCircle className="h-3.5 w-3.5" /> {p.jumlah_klik_wa}
                      </span>

                      <div className="ml-auto flex flex-wrap items-center gap-1.5">
                        {(p.status_moderasi === "draft" || p.status_moderasi === "ditolak") && (
                          <form action={submitDraftAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <button type="submit" className={buttonVariants({ variant: "subtle", size: "sm" })}>
                              <Send className="h-3.5 w-3.5" /> Kirim review
                            </button>
                          </form>
                        )}
                        {p.status_moderasi === "aktif" && (
                          <form action={toggleProductActiveAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="next" value={(!p.is_active).toString()} />
                            <button type="submit" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                              <EyeOff className="h-3.5 w-3.5" /> {p.is_active ? "Sembunyikan" : "Tampilkan"}
                            </button>
                          </form>
                        )}
                        <Link
                          href={`/dashboard/produk/${p.id}/edit`}
                          className={buttonVariants({ variant: "outline", size: "sm" })}
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <form action={deleteProductAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <ConfirmButton
                            confirmText={`Hapus produk "${p.nama_produk}"? Tindakan ini permanen.`}
                            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-destructive hover:bg-destructive/10")}
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Hapus
                          </ConfirmButton>
                        </form>
                      </div>
                    </div>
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
