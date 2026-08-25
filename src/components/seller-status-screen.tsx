import Link from "next/link";
import { Hourglass, Ban, XCircle, RefreshCw, UserPlus } from "lucide-react";
import type { Seller } from "@/lib/types";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Contour } from "@/components/contour";
import { reapplyAction } from "@/app/actions/seller";
import { logoutAction } from "@/app/actions/auth";

export function SellerStatusScreen({ seller }: { seller: Seller | null }) {
  return (
    <div className="relative overflow-hidden">
      <Contour className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[620px] -translate-x-1/2 text-primary/[0.06]" />
      <div className="container flex min-h-[60vh] items-center justify-center py-16">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-card">
          <Body seller={seller} />
          <form action={logoutAction} className="mt-6">
            <button type="submit" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Keluar dari akun
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Body({ seller }: { seller: Seller | null }) {
  if (!seller) {
    return (
      <>
        <Icon icon={UserPlus} />
        <h1 className="mt-4 text-xl font-bold text-foreground">Akun belum lengkap</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Kami tidak menemukan data toko untuk akun ini. Silakan daftar sebagai penjual untuk melengkapi profil toko.
        </p>
        <Link href="/daftar-penjual" className={buttonVariants({ className: "mt-6" })}>
          Daftar sebagai Penjual
        </Link>
      </>
    );
  }

  if (seller.status === "pending") {
    return (
      <>
        <Icon icon={Hourglass} tone="warning" />
        <h1 className="mt-4 text-xl font-bold text-foreground">Menunggu persetujuan admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Terima kasih sudah mendaftar, <strong>{seller.nama_usaha}</strong>. Akunmu sedang ditinjau. Kamu akan
          bisa menambahkan produk setelah disetujui (biasanya dalam 1–2×24 jam).
        </p>
      </>
    );
  }

  if (seller.status === "suspended") {
    return (
      <>
        <Icon icon={Ban} tone="danger" />
        <h1 className="mt-4 text-xl font-bold text-foreground">Akun ditangguhkan</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Akun tokomu untuk sementara dinonaktifkan oleh admin. Produkmu tidak tampil di katalog publik. Hubungi
          admin untuk informasi lebih lanjut.
        </p>
      </>
    );
  }

  // rejected
  return (
    <>
      <Icon icon={XCircle} tone="danger" />
      <h1 className="mt-4 text-xl font-bold text-foreground">Pendaftaran ditolak</h1>
      {seller.alasan_reject && (
        <Alert tone="error" className="mt-4 text-left">
          <span className="font-semibold">Alasan:</span> {seller.alasan_reject}
        </Alert>
      )}
      <p className="mt-3 text-sm text-muted-foreground">
        Perbaiki data sesuai catatan admin, lalu ajukan ulang untuk ditinjau kembali.
      </p>
      <form action={reapplyAction} className="mt-6">
        <Button type="submit" className="w-full">
          <RefreshCw className="h-4 w-4" /> Ajukan ulang
        </Button>
      </form>
    </>
  );
}

function Icon({
  icon: I,
  tone = "info",
}: {
  icon: React.ComponentType<{ className?: string }>;
  tone?: "info" | "warning" | "danger";
}) {
  const bg =
    tone === "warning" ? "bg-warning/10 text-warning" : tone === "danger" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary";
  return (
    <span className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${bg}`}>
      <I className="h-7 w-7" />
    </span>
  );
}
