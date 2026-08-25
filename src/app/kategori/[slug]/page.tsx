import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { getCategoryBySlug, listProducts } from "@/lib/queries";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";
import { Select } from "@/components/ui/select";
import { buttonVariants } from "@/components/ui/button";
import { CategoryIcon } from "@/components/category-icon";
import { PRODUCT_SORTS, type ProductSort } from "@/lib/constants";
import { cn } from "@/lib/utils";

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return { title: "Kategori tidak ditemukan" };
  return {
    title: `${cat.nama} — Produk UMKM Panjalu`,
    description: `Produk kategori ${cat.nama} dari UMKM Panjalu.`,
    alternates: { canonical: `/kategori/${cat.slug}` },
  };
}

export default async function KategoriPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SP>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const cat = await getCategoryBySlug(slug);
  if (!cat) notFound();

  const sort = (str(sp.sort) || "terbaru") as ProductSort;
  const page = Math.max(1, parseInt(str(sp.page) || "1", 10) || 1);
  const result = await listProducts({ categorySlug: slug, sort, page });

  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (sort) params.set("sort", sort);
    params.set("page", String(p));
    return `/kategori/${slug}?${params.toString()}`;
  };

  return (
    <div className="container py-10">
      <header className="mb-8 flex items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-xl bg-primary/10 text-primary">
          <CategoryIcon slug={cat.slug} className="h-7 w-7" />
        </span>
        <div>
          <p className="eyebrow">Kategori</p>
          <h1 className="mt-1 text-3xl font-extrabold text-foreground sm:text-4xl">{cat.nama}</h1>
        </div>
      </header>

      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">{result.count} produk</p>
        <form action={`/kategori/${slug}`} className="w-52">
          <label htmlFor="sort" className="sr-only">Urutkan</label>
          <Select
            id="sort"
            name="sort"
            defaultValue={sort}
            // Submit on change for a snappier feel; still works without JS via Enter.
            className=""
          >
            {Object.entries(PRODUCT_SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </form>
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
                href={buildHref(page - 1)}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  page <= 1 && "pointer-events-none opacity-50",
                )}
              >
                Sebelumnya
              </Link>
              <span className="px-3 text-sm text-muted-foreground">
                {page} / {result.pageCount}
              </span>
              <Link
                href={buildHref(page + 1)}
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
          title={`Belum ada produk di ${cat.nama}`}
          description="Produk untuk kategori ini akan tampil di sini setelah penjual menambahkannya."
          action={
            <Link href="/produk" className={buttonVariants({ variant: "outline" })}>
              Lihat semua produk
            </Link>
          }
        />
      )}
    </div>
  );
}
