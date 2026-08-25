import Link from "next/link";
import type { Metadata } from "next";
import {
  Store,
  MessageCircle,
  Wallet,
  MapPin,
  Compass,
  MousePointerClick,
  ShoppingBag,
  Users,
  ArrowRight,
} from "lucide-react";
import { Contour } from "@/components/contour";
import { buttonVariants } from "@/components/ui/button";
import { getPublicStats } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "UMKM Panjalu adalah katalog digital produk UMKM lokal dengan model display-to-WhatsApp — gratis, tanpa komisi, dan mudah diakses lewat ponsel.",
  alternates: { canonical: "/tentang" },
};

const VALUES = [
  {
    icon: Wallet,
    title: "Gratis & tanpa komisi",
    body: "Tidak ada biaya pendaftaran maupun potongan penjualan. Platform ini murni untuk membantu UMKM tumbuh.",
  },
  {
    icon: MessageCircle,
    title: "Pesan langsung via WhatsApp",
    body: "Tidak ada checkout rumit. Pembeli menemukan produk, lalu chat penjual di WhatsApp — sesuai kebiasaan transaksi UMKM.",
  },
  {
    icon: Store,
    title: "Kelola sendiri",
    body: "Penjual menambah dan memperbarui produknya kapan saja lewat dashboard yang sederhana, tanpa perlu keahlian teknis.",
  },
  {
    icon: MapPin,
    title: "Terbuka untuk semua",
    body: "Berpusat di Panjalu, tetapi UMKM dari luar wilayah pun boleh bergabung dan mendaftar sebagai penjual.",
  },
];

const STEPS = [
  { icon: Compass, title: "Jelajahi", body: "Cari lewat kategori atau kotak pencarian." },
  { icon: MousePointerClick, title: "Pilih produk", body: "Lihat foto, harga, dan info toko di halaman detail." },
  { icon: MessageCircle, title: "Chat WhatsApp", body: "Pesan otomatis terisi — lanjut nego langsung ke penjual." },
];

export default async function TentangPage() {
  const { productCount, sellerCount, categoryCount } = await getPublicStats();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-muted/60 to-background">
        <Contour className="pointer-events-none absolute -right-20 -top-10 h-[130%] w-[520px] text-primary/[0.07]" />
        <div className="container relative max-w-3xl py-16 sm:py-20">
          <p className="eyebrow">Tentang Kami</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] text-foreground sm:text-5xl">
            Etalase digital untuk UMKM Panjalu
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            UMKM Panjalu adalah katalog produk yang menampilkan usaha mikro, kecil, dan menengah dari wilayah
            Panjalu dan sekitarnya dalam satu identitas kolektif — mudah ditemukan, mudah dihubungi.
          </p>
        </div>
      </section>

      {/* What it is */}
      <section className="container max-w-3xl py-14">
        <p className="eyebrow">Apa itu UMKM Panjalu?</p>
        <div className="mt-4 space-y-4 text-lg leading-relaxed text-foreground/90">
          <p>
            Produk UMKM sering tersebar di status WhatsApp, story Instagram, dan grup Facebook, sehingga sulit
            ditemukan calon pembeli. UMKM Panjalu hadir sebagai <strong>katalog terpusat</strong> yang
            mengumpulkan produk-produk itu di satu tempat yang rapi dan bisa dicari.
          </p>
          <p>
            Ini <strong>bukan marketplace transaksional</strong> — tidak ada keranjang, checkout, atau pembayaran
            online. Setiap produk yang diminati akan langsung meneruskan pembeli ke{" "}
            <strong>WhatsApp penjual</strong> untuk negosiasi dan transaksi, persis seperti kebiasaan berjualan UMKM
            selama ini.
          </p>
        </div>
      </section>

      {/* Live stats */}
      {(productCount > 0 || sellerCount > 0) && (
        <section className="border-y border-border bg-primary text-primary-foreground">
          <div className="container grid grid-cols-3 gap-6 py-10 text-center">
            <Stat value={sellerCount} label="UMKM terdaftar" icon={Store} />
            <Stat value={productCount} label="Produk tayang" icon={ShoppingBag} />
            <Stat value={categoryCount} label="Kategori" icon={Compass} />
          </div>
        </section>
      )}

      {/* Values */}
      <section className="container py-16">
        <div className="max-w-2xl">
          <p className="eyebrow">Yang kami perjuangkan</p>
          <h2 className="mt-3 text-3xl font-extrabold text-foreground">Sederhana, murah, dan berpihak pada UMKM</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {VALUES.map((v) => (
            <div key={v.title} className="flex gap-4 rounded-xl border border-border bg-card p-5 shadow-card">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <v.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-bold text-foreground">{v.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{v.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-border bg-muted/50">
        <div className="container py-16">
          <div className="max-w-2xl">
            <p className="eyebrow">Cara kerjanya</p>
            <h2 className="mt-3 text-3xl font-extrabold text-foreground">Dari lihat produk ke chat penjual</h2>
          </div>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative rounded-xl border border-border bg-card p-6 shadow-card">
                <span className="absolute right-5 top-5 font-display text-3xl font-extrabold text-primary/15">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-foreground">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Audience + CTA */}
      <section className="container py-16">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col rounded-2xl border border-border bg-card p-7 shadow-card">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-accent/15 text-accent-foreground">
              <Users className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-xl font-bold text-foreground">Untuk pembeli</h3>
            <p className="mt-2 flex-1 text-muted-foreground">
              Temukan produk lokal terbaik tanpa perlu akun. Cukup jelajah, pilih, dan hubungi penjualnya langsung.
            </p>
            <Link href="/produk" className={buttonVariants({ variant: "outline", className: "mt-5 self-start" })}>
              Jelajahi produk <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative flex flex-col overflow-hidden rounded-2xl bg-primary p-7 text-primary-foreground">
            <Contour className="pointer-events-none absolute -right-10 -top-12 h-[150%] w-80 text-primary-foreground/[0.08]" />
            <span className="relative grid h-11 w-11 place-items-center rounded-lg bg-white/15">
              <Store className="h-5 w-5" />
            </span>
            <h3 className="relative mt-4 text-xl font-bold">Untuk penjual</h3>
            <p className="relative mt-2 flex-1 text-primary-foreground/80">
              Punya usaha? Tampilkan produkmu ke lebih banyak pembeli dan terima pesanan langsung di WhatsApp —
              gratis, tanpa komisi.
            </p>
            <Link
              href="/cara-bergabung"
              className={buttonVariants({ variant: "accent", className: "relative mt-5 self-start" })}
            >
              Cara bergabung <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function Stat({
  value,
  label,
  icon: Icon,
}: {
  value: number;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex flex-col items-center">
      <Icon className="h-5 w-5 text-primary-foreground/70" />
      <span className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
        {value.toLocaleString("id-ID")}
      </span>
      <span className="mt-1 text-sm text-primary-foreground/70">{label}</span>
    </div>
  );
}
