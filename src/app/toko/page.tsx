import Link from "next/link";
import type { Metadata } from "next";
import { Store as StoreIcon } from "lucide-react";
import { listSellers, getCategories } from "@/lib/queries";
import { SellerCard } from "@/components/seller-card";
import { EmptyState } from "@/components/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Direktori UMKM",
  description: "Direktori seluruh UMKM Panjalu yang terdaftar — telusuri per kategori usaha dan wilayah.",
};

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function TokoDirectoryPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = str(sp.q);
  const kategori = str(sp.kategori);

  const [categories, sellers] = await Promise.all([
    getCategories(),
    listSellers({ q, categorySlug: kategori }),
  ]);

  return (
    <div className="container py-10">
      <header className="mb-8">
        <p className="eyebrow">Direktori</p>
        <h1 className="mt-3 text-3xl font-extrabold text-foreground sm:text-4xl">UMKM Terdaftar</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Kenali para pelaku UMKM Panjalu dan sekitarnya. Buka profil toko untuk melihat seluruh produknya.
        </p>
      </header>

      <form
        action="/toko"
        className="mb-8 grid gap-3 rounded-xl border border-border bg-card p-4 shadow-card sm:grid-cols-[1fr_1fr_auto]"
      >
        <div>
          <label htmlFor="q" className="sr-only">Cari toko</label>
          <Input id="q" name="q" defaultValue={q} placeholder="Cari nama usaha…" />
        </div>
        <div>
          <label htmlFor="kat" className="sr-only">Kategori usaha</label>
          <Select id="kat" name="kategori" defaultValue={kategori}>
            <option value="">Semua kategori usaha</option>
            {categories
              .filter((c) => !c.parent_id)
              .map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.nama}
                </option>
              ))}
          </Select>
        </div>
        <button type="submit" className={buttonVariants()}>
          Cari
        </button>
      </form>

      <p className="mb-5 text-sm text-muted-foreground">{sellers.length} UMKM ditemukan</p>

      {sellers.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {sellers.map((s) => (
            <SellerCard key={s.id} seller={s} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={StoreIcon}
          title="Belum ada UMKM yang cocok"
          description="Coba ubah kata kunci atau kategori. UMKM baru muncul di sini setelah disetujui admin."
          action={
            <Link href="/daftar-penjual" className={buttonVariants()}>
              Daftar sebagai Penjual
            </Link>
          }
        />
      )}
    </div>
  );
}
