import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Contour } from "@/components/contour";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden">
      <Contour className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 text-primary/[0.06]" />
      <div className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="font-display text-7xl font-extrabold text-primary">404</p>
        <h1 className="mt-4 text-2xl font-bold text-foreground">Halaman tidak ditemukan</h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          Halaman yang kamu cari mungkin sudah dipindahkan atau tidak tersedia.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Ke Beranda
          </Link>
          <Link href="/produk" className={buttonVariants()}>
            Lihat Produk
          </Link>
        </div>
      </div>
    </div>
  );
}
