import Link from "next/link";
import { Logo } from "@/components/logo";
import { Contour } from "@/components/contour";

export function AuthShell({
  title,
  subtitle,
  children,
  wide,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Contour className="pointer-events-none absolute -right-24 top-1/3 h-[600px] w-[600px] text-primary-foreground/[0.08]" />
        <Link href="/" className="relative [&_span]:text-primary-foreground">
          <Logo />
        </Link>
        <div className="relative max-w-md">
          <p className="font-display text-3xl font-extrabold leading-tight">
            Etalase digital untuk UMKM Panjalu.
          </p>
          <p className="mt-4 text-primary-foreground/75">
            Tampilkan produkmu, jangkau lebih banyak pembeli, dan terima pesanan langsung lewat WhatsApp —
            gratis.
          </p>
        </div>
        <p className="relative text-sm text-primary-foreground/60">
          Bukan platform transaksi. Pemesanan langsung ke penjual via WhatsApp.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 py-12 sm:p-12">
        <div className={wide ? "w-full max-w-xl" : "w-full max-w-sm"}>
          <div className="mb-8 lg:hidden">
            <Link href="/">
              <Logo />
            </Link>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground">{title}</h1>
          {subtitle && <p className="mt-1.5 text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
