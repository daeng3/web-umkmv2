import Link from "next/link";
import type { Metadata } from "next";
import {
  UserPlus,
  ClipboardCheck,
  PackagePlus,
  BadgeCheck,
  MessageCircle,
  Wallet,
  Search,
  Store,
  Phone,
  Camera,
  Tag,
} from "lucide-react";
import { Contour } from "@/components/contour";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Cara Bergabung sebagai Penjual",
  description:
    "Panduan mendaftar dan berjualan di UMKM Panjalu: gratis, tanpa komisi, cukup verifikasi nomor WhatsApp. Ikuti langkahnya dan mulai tampilkan produkmu.",
  alternates: { canonical: "/cara-bergabung" },
};

const STEPS = [
  {
    icon: UserPlus,
    title: "Daftar & lengkapi profil toko",
    body: "Isi nama usaha, nomor WhatsApp, wilayah, dan kategori. Butuh sekitar 2 menit.",
  },
  {
    icon: ClipboardCheck,
    title: "Tunggu persetujuan admin",
    body: "Admin meninjau pendaftaranmu — biasanya dalam 1–2×24 jam. Kamu diberi tahu lewat email.",
  },
  {
    icon: PackagePlus,
    title: "Tambah produk & foto",
    body: "Setelah disetujui, unggah produk: nama, harga (atau 'Hubungi untuk harga'), deskripsi, dan hingga 5 foto.",
  },
  {
    icon: BadgeCheck,
    title: "Produk direview lalu tayang",
    body: "Setiap produk baru ditinjau singkat oleh admin, lalu tampil di katalog publik dan halaman tokomu.",
  },
  {
    icon: MessageCircle,
    title: "Terima pesanan via WhatsApp",
    body: "Pembeli klik tombol WhatsApp di produkmu — pesan otomatis terisi, dan kamu closing langsung di WhatsApp.",
  },
];

const NEEDS = [
  { icon: Phone, title: "Nomor WhatsApp aktif", body: "Jadi jalur pemesanan utama. Cukup ini untuk verifikasi — tanpa KTP atau NIB." },
  { icon: Camera, title: "Foto produk", body: "Minimal satu foto per produk. Foto yang terang dan jelas lebih menarik pembeli." },
  { icon: Tag, title: "Nama, harga & deskripsi", body: "Informasi dasar produk. Harga boleh dikosongkan bila sifatnya nego." },
];

const BENEFITS = [
  { icon: Wallet, title: "Gratis, tanpa komisi", body: "Tidak ada biaya apa pun, sekarang dan seterusnya." },
  { icon: Search, title: "Ditemukan di Google", body: "Setiap produk & toko punya halaman ber-SEO agar mudah dicari." },
  { icon: Store, title: "Kelola mandiri", body: "Tambah, edit, sembunyikan produk kapan saja dari dashboard." },
  { icon: MessageCircle, title: "Langsung ke WhatsApp", body: "Tanpa perantara pembayaran — closing sesuai caramu." },
];

const FAQ = [
  { q: "Apakah benar-benar gratis?", a: "Ya. Tidak ada biaya pendaftaran maupun potongan penjualan. Platform ini gratis penuh untuk seluruh UMKM." },
  { q: "Apakah harus berasal dari Panjalu?", a: "Tidak. Berpusat di Panjalu, tetapi UMKM dari luar wilayah juga dipersilakan mendaftar sebagai penjual." },
  { q: "Perlu KTP atau dokumen usaha?", a: "Tidak. Untuk saat ini cukup verifikasi nomor WhatsApp yang aktif. Alamat lengkap (jika diisi) hanya untuk admin dan tidak ditampilkan ke publik." },
  { q: "Bagaimana pembeli membayar?", a: "Pembayaran terjadi di luar platform — lewat WhatsApp, transfer, atau COD sesuai kesepakatanmu dengan pembeli. UMKM Panjalu hanya menghubungkan." },
  { q: "Berapa lama proses persetujuan?", a: "Umumnya 1–2×24 jam untuk pendaftaran akun maupun review produk baru." },
  { q: "Bisakah saya mengedit produk yang sudah tayang?", a: "Bisa. Perubahan penting akan dikirim kembali ke antrean review admin sebelum tayang lagi, untuk menjaga kualitas katalog." },
];

export default function CaraBergabungPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-muted/60 to-background">
        <Contour className="pointer-events-none absolute -right-20 -top-10 h-[130%] w-[520px] text-primary/[0.07]" />
        <div className="container relative max-w-3xl py-16 sm:py-20">
          <p className="eyebrow">Untuk Penjual</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] text-foreground sm:text-5xl">
            Jualan online, <span className="text-primary">tanpa ribet</span>.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Daftarkan UMKM-mu, tampilkan produk, dan terima pesanan langsung di WhatsApp. Gratis, tanpa komisi,
            dan bisa dikelola sendiri dari ponsel.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/daftar-penjual" className={buttonVariants({ size: "lg" })}>
              <Store className="h-5 w-5" /> Daftar sekarang
            </Link>
            <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Sudah punya akun? Masuk
            </Link>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="container max-w-3xl py-16">
        <div className="mb-10">
          <p className="eyebrow">Langkah demi langkah</p>
          <h2 className="mt-3 text-3xl font-extrabold text-foreground">Lima langkah sampai jualan</h2>
        </div>
        <ol className="relative space-y-8 before:absolute before:left-[19px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-border">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative flex gap-5">
              <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground shadow-sm">
                {i + 1}
              </span>
              <div className="pt-1">
                <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
                  <s.icon className="h-5 w-5 text-primary" /> {s.title}
                </h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* What you need */}
      <section className="border-y border-border bg-muted/50">
        <div className="container py-16">
          <div className="max-w-2xl">
            <p className="eyebrow">Yang kamu butuhkan</p>
            <h2 className="mt-3 text-3xl font-extrabold text-foreground">Cukup hal-hal dasar ini</h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {NEEDS.map((n) => (
              <div key={n.title} className="rounded-xl border border-border bg-card p-6 shadow-card">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
                  <n.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-foreground">{n.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="container py-16">
        <div className="max-w-2xl">
          <p className="eyebrow">Kenapa bergabung</p>
          <h2 className="mt-3 text-3xl font-extrabold text-foreground">Keuntungan untuk tokomu</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="rounded-xl border border-border bg-card p-5 shadow-card">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent/15 text-accent-foreground">
                <b.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-semibold text-foreground">{b.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-border bg-muted/50">
        <div className="container max-w-3xl py-16">
          <div className="mb-8">
            <p className="eyebrow">Pertanyaan umum</p>
            <h2 className="mt-3 text-3xl font-extrabold text-foreground">Yang sering ditanyakan</h2>
          </div>
          <div className="space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-border bg-card px-5 shadow-card [&_summary]:list-none"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 font-semibold text-foreground">
                  {item.q}
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-16">
        <div className="relative overflow-hidden rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <Contour className="pointer-events-none absolute left-1/2 -top-16 h-[150%] w-[520px] -translate-x-1/2 text-primary-foreground/[0.08]" />
          <div className="relative mx-auto max-w-xl">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Siap menampilkan produkmu?</h2>
            <p className="mt-3 text-primary-foreground/80">
              Bergabung hanya butuh beberapa menit. Mari perkenalkan UMKM-mu ke lebih banyak pembeli.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/daftar-penjual" className={buttonVariants({ variant: "accent", size: "lg" })}>
                <Store className="h-5 w-5" /> Daftar sebagai Penjual
              </Link>
              <Link
                href="/produk"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "border-white/30 bg-transparent text-primary-foreground hover:bg-white/10",
                })}
              >
                Lihat contoh katalog
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
