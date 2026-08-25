import Link from "next/link";
import { Users, UserCheck, PackageCheck, Clock, MessageCircle, Eye, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, StatCard, Panel } from "@/components/panel-ui";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";

export default async function AdminHome() {
  const supabase = await createClient();
  const [{ data: sellers }, { data: products }] = await Promise.all([
    supabase.from("sellers").select("status"),
    supabase.from("products").select("status_moderasi, jumlah_klik_wa, jumlah_views, nama_produk, slug"),
  ]);

  const s = (sellers as { status: string }[]) ?? [];
  const p =
    (products as { status_moderasi: string; jumlah_klik_wa: number; jumlah_views: number; nama_produk: string; slug: string }[]) ??
    [];

  const sellersActive = s.filter((x) => x.status === "active").length;
  const sellersPending = s.filter((x) => x.status === "pending").length;
  const productsLive = p.filter((x) => x.status_moderasi === "aktif").length;
  const productsReview = p.filter((x) => x.status_moderasi === "menunggu_review").length;
  const totalClicks = p.reduce((a, x) => a + x.jumlah_klik_wa, 0);
  const top = [...p].filter((x) => x.jumlah_klik_wa > 0).sort((a, b) => b.jumlah_klik_wa - a.jumlah_klik_wa).slice(0, 5);

  return (
    <div>
      <PageHeader title="Ringkasan Platform" description="Pantau pertumbuhan dan antrean moderasi UMKM Panjalu." />

      {(sellersPending > 0 || productsReview > 0) && (
        <Alert tone="warning" className="mb-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            {sellersPending > 0 && (
              <Link href="/admin/penjual?status=pending" className="font-semibold underline">
                {sellersPending} penjual menunggu persetujuan
              </Link>
            )}
            {productsReview > 0 && (
              <Link href="/admin/produk?status=menunggu_review" className="font-semibold underline">
                {productsReview} produk menunggu review
              </Link>
            )}
          </div>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Penjual aktif" value={sellersActive} icon={UserCheck} />
        <StatCard label="Menunggu persetujuan" value={sellersPending} icon={Users} />
        <StatCard label="Produk tayang" value={productsLive} icon={PackageCheck} />
        <StatCard label="Produk direview" value={productsReview} icon={Clock} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <StatCard label="Total klik WhatsApp" value={totalClicks.toLocaleString("id-ID")} icon={MessageCircle} hint="Indikator utama konversi minat" />
        <StatCard label="Total produk" value={p.length} icon={Eye} />
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Produk terpopuler</h2>
          <Link href="/admin/produk" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            Kelola produk <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {top.length > 0 ? (
          <Panel className="divide-y divide-border">
            {top.map((x, i) => (
              <div key={x.slug} className="flex items-center gap-4 p-4">
                <span className="font-display text-lg font-bold text-muted-foreground">{i + 1}</span>
                <Link href={`/produk/${x.slug}`} className="min-w-0 flex-1 truncate font-medium text-foreground hover:text-primary">
                  {x.nama_produk}
                </Link>
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MessageCircle className="h-4 w-4" /> {x.jumlah_klik_wa}
                </span>
              </div>
            ))}
          </Panel>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground">
            Belum ada data klik WhatsApp.
          </p>
        )}
      </div>
    </div>
  );
}
