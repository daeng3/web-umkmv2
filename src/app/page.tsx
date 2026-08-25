import Link from "next/link";
import { Search, ArrowRight, Compass, MousePointerClick, MessageCircle, Store } from "lucide-react";
import { getHomeData } from "@/lib/queries";
import { Contour } from "@/components/contour";
import { CategoryIcon } from "@/components/category-icon";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { inputBase } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  const { categories, latest, productCount, sellerCount } = await getHomeData();

  return (
    <>
      {/* ---------------------------------------------------------- Hero --- */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-muted/60 to-background">
        <Contour className="pointer-events-none absolute -right-16 -top-10 h-[130%] w-[560px] text-primary/[0.07]" />
        <div className="container relative py-16 sm:py-24">
          <div className="max-w-2xl">
            <p className="eyebrow">Panjalu · Ciamis, Jawa Barat</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] text-foreground sm:text-5xl lg:text-6xl">
              Produk lokal Panjalu, <span className="text-primary">satu ketukan</span> ke penjualnya.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Jelajahi kuliner, kerajinan, dan hasil bumi dari UMKM Panjalu. Suka sesuatu? Langsung chat
              penjualnya di WhatsApp — tanpa perlu akun.
            </p>

            <form action="/produk" className="mt-8 flex w-full max-w-lg gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  name="q"
                  aria-label="Cari produk"
                  placeholder="Cari produk, mis. keripik, batik, madu…"
                  className={cn(inputBase, "h-12 pl-11 text-base")}
                />
              </div>
              <button type="submit" className={buttonVariants({ size: "lg" })}>
                Cari
              </button>
            </form>

            {(productCount > 0 || sellerCount > 0) && (
              <p className="mt-4 text-sm text-muted-foreground">
                <strong className="font-semibold text-foreground">{productCount}</strong> produk dari{" "}
                <strong className="font-semibold text-foreground">{sellerCount}</strong> UMKM terdaftar
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ Categories --- */}
      {categories.length > 0 && (
        <section className="container py-14">
          <SectionHead eyebrow="Kategori" title="Belanja per kategori" />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories
              .filter((c) => !c.parent_id)
              .map((cat) => (
                <Link
                  key={cat.id}
                  href={`/kategori/${cat.slug}`}
                  className="group flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <CategoryIcon slug={cat.slug} className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-semibold text-foreground">{cat.nama}</span>
                </Link>
              ))}
          </div>
        </section>
      )}

      {/* -------------------------------------------------- Latest products --- */}
      <section className="container py-6 pb-16">
        <div className="flex items-end justify-between gap-4">
          <SectionHead eyebrow="Baru masuk" title="Produk terbaru" />
          <Link
            href="/produk"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            Lihat semua <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {latest.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {latest.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-8"
            icon={Store}
            title="Belum ada produk"
            description="Katalog masih kosong. Jadilah UMKM pertama yang menampilkan produknya di sini."
            action={
              <Link href="/daftar-penjual" className={buttonVariants()}>
                Daftar sebagai Penjual
              </Link>
            }
          />
        )}
      </section>

      {/* --------------------------------------------------- How it works --- */}
      <section className="border-y border-border bg-muted/50">
        <div className="container py-16">
          <SectionHead eyebrow="Cara memesan" title="Tiga langkah sampai ke penjual" centered />
          <ol className="mx-auto mt-10 grid max-w-4xl gap-6 sm:grid-cols-3">
            {[
              { icon: Compass, t: "Jelajahi", d: "Cari lewat kategori atau kotak pencarian di atas." },
              { icon: MousePointerClick, t: "Pilih produk", d: "Buka detail produk untuk lihat foto, harga, dan info toko." },
              { icon: MessageCircle, t: "Chat WhatsApp", d: "Klik tombol WhatsApp — pesan otomatis terisi, lanjut nego di sana." },
            ].map((step, i) => (
              <li key={step.t} className="relative rounded-xl border border-border bg-card p-6 shadow-card">
                <span className="absolute right-5 top-5 font-display text-3xl font-extrabold text-primary/15">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                  <step.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-foreground">{step.t}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{step.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* --------------------------------------------------- Seller CTA --- */}
      <section className="container py-16">
        <div className="relative overflow-hidden rounded-2xl bg-primary px-6 py-12 text-primary-foreground sm:px-12">
          <Contour className="pointer-events-none absolute -right-10 -top-16 h-[150%] w-96 text-primary-foreground/[0.08]" />
          <div className="relative max-w-xl">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Punya usaha di Panjalu? Gabung gratis.</h2>
            <p className="mt-3 text-primary-foreground/80">
              Tampilkan produkmu ke lebih banyak pembeli dan terima pesanan langsung di WhatsApp. Tanpa
              biaya, tanpa komisi.
            </p>
            <Link
              href="/daftar-penjual"
              className={buttonVariants({ variant: "accent", size: "lg", className: "mt-6" })}
            >
              <Store className="h-5 w-5" /> Daftar sebagai Penjual
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({
  eyebrow,
  title,
  centered,
}: {
  eyebrow: string;
  title: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "text-center" : ""}>
      <p className={cn("eyebrow", centered && "justify-center")}>{eyebrow}</p>
      <h2 className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">{title}</h2>
    </div>
  );
}
