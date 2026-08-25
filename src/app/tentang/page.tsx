import Link from "next/link";
import type { Metadata } from "next";
import { Award, Target, ListChecks, CheckCircle2, Rocket, ShoppingBag, Store } from "lucide-react";
import { Contour } from "@/components/contour";
import { buttonVariants } from "@/components/ui/button";
import { getPublicStats } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "UMKM Panjalu adalah etalase digital yang lahir dari program Pengabdian kepada Masyarakat berpendanaan Hibah BIMA untuk memperkuat daya saing UMKM snack lokal Desa Ciomas, Ciamis.",
  alternates: { canonical: "/tentang" },
};

const PROGRAM = {
  judul:
    "Penguatan Daya Saing Paguyuban UMKM Snack Lokal di Desa Ciomas, Ciamis melalui Peningkatan Mutu, Sertifikasi Halal, PIRT, dan Pemasaran Digital",
  skema: "Pemberdayaan Berbasis Masyarakat",
  program: "Pemberdayaan Kemitraan Masyarakat",
  pendanaan: "Hibah BIMA",
};

const METODE = [
  "Focus Group Discussion (FGD) untuk mengidentifikasi titik kritis penurunan mutu produk.",
  "Sosialisasi & bimbingan teknis: keamanan pangan, SOP produksi, sertifikasi Halal & PIRT, serta pemasaran digital.",
  "Pendampingan penyusunan dan implementasi SOP produksi.",
  "Pengadaan & pemanfaatan teknologi tepat guna (spinner minyak, food slicer, dan peralatan penunjang).",
  "Pendampingan kemasan baru dan konten promosi digital melalui media sosial serta Google My Business.",
];

const LUARAN = [
  "Diperolehnya sertifikat Halal dan PIRT.",
  "SOP produksi tersusun dan terimplementasi.",
  "Peningkatan mutu dan konsistensi produk.",
  "Kemasan lebih menarik dan sesuai regulasi.",
  "Kapasitas dan jangkauan pemasaran digital meningkat.",
];

const SUPPORTERS = [
  { src: "https://lppm.usm.ac.id/wp-content/uploads/2025/10/Primary_Horizontal-Logo-1024x302.png", alt: "Kampus Berdampak" },
  { src: "https://peternakan.unhas.ac.id/wp-content/uploads/2024/06/bima.png", alt: "BIMA" },
  { src: "https://upload.wikimedia.org/wikipedia/commons/3/3b/Logo_Universitas_BTH_Hitam.png", alt: "Universitas BTH" },
  { src: "https://www.freepnglogos.com/uploads/tut-wuri-handayani-png-logo/vector-wuri-handayani-warna-0.png", alt: "Tut Wuri Handayani" },
];

export default async function TentangPage() {
  const { productCount, sellerCount } = await getPublicStats();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-muted/60 to-background">
        <Contour className="pointer-events-none absolute -right-20 -top-10 h-[130%] w-[520px] text-primary/[0.07]" />
        <div className="container relative max-w-3xl py-16 sm:py-20">
          <p className="eyebrow">Tentang Kami</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] text-foreground sm:text-5xl">
            Tentang UMKM Panjalu
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            UMKM Panjalu adalah etalase digital yang lahir dari program{" "}
            <strong className="text-foreground">Pengabdian kepada Masyarakat</strong> dan didanai{" "}
            <strong className="text-foreground">Hibah BIMA</strong> — untuk memperkuat daya saing UMKM
            snack lokal di Desa Ciomas, Ciamis.
          </p>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent/15 px-3.5 py-1.5 text-sm font-semibold text-accent-foreground">
            <Award className="h-4 w-4" /> Didanai oleh Hibah BIMA
          </span>
        </div>
      </section>

      {/* Program info */}
      <section className="container max-w-3xl py-14">
        <p className="eyebrow">Informasi Program</p>
        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-card">
          <dl className="divide-y divide-border">
            <InfoRow label="Judul" value={PROGRAM.judul} />
            <InfoRow label="Skema" value={PROGRAM.skema} />
            <InfoRow label="Program" value={PROGRAM.program} />
            <InfoRow label="Pendanaan" value={PROGRAM.pendanaan} />
          </dl>
        </div>
      </section>

      {/* Latar belakang */}
      <section className="container max-w-3xl">
        <p className="eyebrow">Latar Belakang</p>
        <div className="mt-4 space-y-4 text-lg leading-relaxed text-foreground/90">
          <p>
            UMKM pangan merupakan sektor strategis dalam mendukung perekonomian daerah dan peningkatan
            kesejahteraan masyarakat. Kabupaten Ciamis memiliki potensi besar pada UMKM snack lokal berbasis
            bahan pangan lokal seperti singkong, pisang, ubi, dan hanjeli.
          </p>
          <p>
            Paguyuban UMKM Snack Lokal Desa Ciomas — yang beranggotakan tiga UMKM aktif — menghadapi sejumlah
            kendala: mutu dan efisiensi produksi belum optimal, belum memiliki legalitas berupa sertifikat
            Halal dan PIRT, kemasan masih sederhana, serta rendahnya pemanfaatan pemasaran digital. Akibatnya,
            jangkauan pasar terbatas, daya saing produk rendah, dan omzet penjualan stagnan.
          </p>
        </div>
      </section>

      {/* Tujuan */}
      <section className="container max-w-3xl py-10">
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-6">
          <div className="flex items-center gap-2 text-primary">
            <Target className="h-5 w-5" />
            <h2 className="text-lg font-bold">Tujuan Program</h2>
          </div>
          <p className="mt-2 leading-relaxed text-foreground/90">
            Meningkatkan daya saing Paguyuban UMKM Snack Lokal Desa Ciomas melalui penguatan mutu produksi,
            pendampingan sertifikasi Halal dan PIRT, serta pengembangan pemasaran digital yang terintegrasi.
          </p>
        </div>
      </section>

      {/* Metode & Luaran */}
      <section className="container max-w-3xl">
        <div className="grid gap-6 sm:grid-cols-2">
          <ListCard icon={ListChecks} title="Metode Pelaksanaan" items={METODE} />
          <ListCard icon={CheckCircle2} title="Target Luaran" items={LUARAN} />
        </div>
      </section>

      {/* Dampak */}
      <section className="container max-w-3xl py-12">
        <p className="eyebrow">Dampak yang Diharapkan</p>
        <div className="mt-4 space-y-4 text-lg leading-relaxed text-foreground/90">
          <p>
            Program ini diharapkan mampu meningkatkan omzet UMKM, memperluas akses pasar, serta mendorong
            kemandirian dan keberlanjutan usaha.
          </p>
          <p>
            Kegiatan ini juga mendukung pencapaian <strong className="text-foreground">SDGs</strong>,{" "}
            <strong className="text-foreground">IKU</strong> perguruan tinggi,{" "}
            <strong className="text-foreground">Asta Cita</strong>, serta{" "}
            <strong className="text-foreground">Rencana Induk Riset Nasional</strong> melalui pemberdayaan
            UMKM pangan berbasis inovasi dan kebutuhan.
          </p>
        </div>
      </section>

      {/* Peran situs + capaian */}
      <section className="border-y border-border bg-muted/50">
        <div className="container max-w-3xl py-12">
          <div className="flex items-center gap-2 text-primary">
            <Rocket className="h-5 w-5" />
            <h2 className="text-lg font-bold">Peran situs ini</h2>
          </div>
          <p className="mt-2 leading-relaxed text-foreground/90">
            Situs <strong className="text-foreground">UMKM Panjalu</strong> merupakan salah satu luaran{" "}
            <em>pemasaran digital</em> dari program ini: etalase daring yang mempertemukan produk UMKM dengan
            pembeli, lalu meneruskan pemesanan langsung ke WhatsApp penjual.
          </p>
          {(productCount > 0 || sellerCount > 0) && (
            <div className="mt-6 grid max-w-md grid-cols-2 gap-4">
              <MiniStat value={sellerCount} label="UMKM terdaftar" icon={Store} />
              <MiniStat value={productCount} label="Produk tayang" icon={ShoppingBag} />
            </div>
          )}
        </div>
      </section>

      {/* Supporters */}
      <section className="container py-14">
        <p className="text-center text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Didukung oleh
        </p>
        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-x-10 gap-y-8">
          {SUPPORTERS.map((s) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={s.alt}
              src={s.src}
              alt={s.alt}
              title={s.alt}
              loading="lazy"
              className="h-14 w-auto object-contain sm:h-16"
            />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container pb-16">
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center shadow-card sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h2 className="text-xl font-bold text-foreground">Dukung UMKM lokal</h2>
            <p className="mt-1 text-muted-foreground">Jelajahi produknya, atau daftarkan usahamu — gratis.</p>
          </div>
          <div className="flex shrink-0 gap-3">
            <Link href="/produk" className={buttonVariants({ variant: "outline" })}>
              Lihat produk
            </Link>
            <Link href="/daftar-penjual" className={buttonVariants()}>
              Daftar penjual
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 p-5 sm:grid-cols-[130px_1fr] sm:gap-4">
      <dt className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="leading-relaxed text-foreground">{value}</dd>
    </div>
  );
}

function ListCard({
  icon: Icon,
  title,
  items,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card">
      <div className="flex items-center gap-2 text-primary">
        <Icon className="h-5 w-5" />
        <h2 className="text-base font-bold text-foreground">{title}</h2>
      </div>
      <ul className="mt-4 space-y-2.5">
        {items.map((it) => (
          <li key={it} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MiniStat({
  value,
  label,
  icon: Icon,
}: {
  value: number;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-card">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <p className="mt-1.5 font-display text-2xl font-extrabold text-foreground">
        {value.toLocaleString("id-ID")}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
