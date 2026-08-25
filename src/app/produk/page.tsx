import Link from "next/link";
import type { Metadata } from "next";
import { SlidersHorizontal, PackageSearch } from "lucide-react";
import { listProducts, getCategories } from "@/lib/queries";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { PRODUCT_SORTS, type ProductSort } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Katalog Produk",
  description: "Jelajahi semua produk UMKM Panjalu — filter berdasarkan kategori, wilayah, dan harga.",
};

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ProdukPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = str(sp.q);
  const kategori = str(sp.kategori);
  const wilayah = str(sp.wilayah);
  const sort = (str(sp.sort) || "terbaru") as ProductSort;
  const page = Math.max(1, parseInt(str(sp.page) || "1", 10) || 1);

  const [categories, result] = await Promise.all([
    getCategories(),
    listProducts({ q, categorySlug: kategori, wilayah, sort, page }),
  ]);

  const buildHref = (over: Record<string, string | number>) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (kategori) p.set("kategori", kategori);
    if (wilayah) p.set("wilayah", wilayah);
    if (sort) p.set("sort", sort);
    for (const [k, v] of Object.entries(over)) {
      if (v === "" || v == null) p.delete(k);
      else p.set(k, String(v));
    }
    const s = p.toString();
    return `/produk${s ? `?${s}` : ""}`;
  };

  return (
    <div className="container py-10">
      <header className="mb-8">
        <p className="eyebrow">Katalog</p>
        <h1 className="mt-3 text-3xl font-extrabold text-foreground sm:text-4xl">
          {q ? `Hasil untuk "${q}"` : kategori ? `Kategori: ${kategori}` : "Semua Produk"}
        </h1>
      </header>

      {/* Filters — plain GET form, works without JS */}
      <form
        action="/produk"
        className="mb-8 grid gap-3 rounded-xl border border-border bg-card p-4 shadow-card sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
      >
        <div>
          <label htmlFor="f-q" className="sr-only">Cari produk</label>
          <Input id="f-q" name="q" defaultValue={q} placeholder="Cari produk…" />
        </div>
        <div>
          <label htmlFor="f-kat" className="sr-only">Kategori</label>
          <Select id="f-kat" name="kategori" defaultValue={kategori}>
            <option value="">Semua kategori</option>
            {categories
              .filter((c) => !c.parent_id)
              .map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.nama}
                </option>
              ))}
          </Select>
        </div>
        <div>
          <label htmlFor="f-sort" className="sr-only">Urutkan</label>
          <Select id="f-sort" name="sort" defaultValue={sort}>
            {Object.entries(PRODUCT_SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex gap-2">
          <button type="submit" className={buttonVariants({ className: "flex-1" })}>
            <SlidersHorizontal className="h-4 w-4" /> Terapkan
          </button>
        </div>
        {wilayah && <input type="hidden" name="wilayah" value={wilayah} />}
      </form>

      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{result.count} produk ditemukan</p>
        {(q || kategori || wilayah || sort !== "terbaru") && (
          <Link href="/produk" className="text-sm font-medium text-primary hover:underline">
            Reset filter
          </Link>
        )}
      </div>

      {result.items.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {result.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {result.pageCount > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Halaman">
              <Link
                href={buildHref({ page: page - 1 })}
                aria-disabled={page <= 1}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  page <= 1 && "pointer-events-none opacity-50",
                )}
              >
                Sebelumnya
              </Link>
              <span className="px-3 text-sm text-muted-foreground">
                Halaman {page} dari {result.pageCount}
              </span>
              <Link
                href={buildHref({ page: page + 1 })}
                aria-disabled={page >= result.pageCount}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  page >= result.pageCount && "pointer-events-none opacity-50",
                )}
              >
                Berikutnya
              </Link>
            </nav>
          )}
        </>
      ) : (
        <EmptyState
          icon={PackageSearch}
          title="Produk tidak ditemukan"
          description="Coba kata kunci lain atau reset filter untuk melihat semua produk."
          action={
            <Link href="/produk" className={buttonVariants({ variant: "outline" })}>
              Reset filter
            </Link>
          }
        />
      )}
    </div>
  );
}
