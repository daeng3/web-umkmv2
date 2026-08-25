import Link from "next/link";
import { Plus, Eye, MessageCircle, PackageCheck, Clock, TrendingUp } from "lucide-react";
import { getMySeller } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, StatCard, Panel } from "@/components/panel-ui";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { ProductStatusBadge } from "@/components/status-badge";
import type { Product } from "@/lib/types";

export default async function DashboardHome() {
  const seller = await getMySeller();
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id, nama_produk, slug, status_moderasi, is_active, is_hidden_by_admin, jumlah_views, jumlah_klik_wa")
    .eq("seller_id", seller!.id);
  const products = (data as Product[]) ?? [];

  const tayang = products.filter(
    (p) => p.status_moderasi === "aktif" && p.is_active && !p.is_hidden_by_admin,
  ).length;
  const review = products.filter((p) => p.status_moderasi === "menunggu_review").length;
  const views = products.reduce((s, p) => s + p.jumlah_views, 0);
  const clicks = products.reduce((s, p) => s + p.jumlah_klik_wa, 0);
  const top = [...products].filter((p) => p.jumlah_klik_wa > 0).sort((a, b) => b.jumlah_klik_wa - a.jumlah_klik_wa).slice(0, 5);

  return (
    <div>
      <PageHeader
        title={`Halo, ${seller!.nama_usaha} 👋`}
        description="Ringkasan performa toko dan produkmu."
        action={
          <Link href="/dashboard/produk/tambah" className={buttonVariants()}>
            <Plus className="h-4 w-4" /> Tambah Produk
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Produk tayang" value={tayang} icon={PackageCheck} hint={`${products.length} produk total`} />
        <StatCard label="Menunggu review" value={review} icon={Clock} />
        <StatCard label="Total dilihat" value={views.toLocaleString("id-ID")} icon={Eye} />
        <StatCard label="Klik WhatsApp" value={clicks.toLocaleString("id-ID")} icon={MessageCircle} />
      </div>

      <div className="mt-8">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-foreground">
          <TrendingUp className="h-5 w-5 text-primary" /> Produk terpopuler
        </h2>
        {top.length > 0 ? (
          <Panel className="divide-y divide-border">
            {top.map((p, i) => (
              <div key={p.id} className="flex items-center gap-4 p-4">
                <span className="font-display text-lg font-bold text-muted-foreground">{i + 1}</span>
                <Link href={`/produk/${p.slug}`} className="min-w-0 flex-1 truncate font-medium text-foreground hover:text-primary">
                  {p.nama_produk}
                </Link>
                <ProductStatusBadge status={p.status_moderasi} />
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MessageCircle className="h-4 w-4" /> {p.jumlah_klik_wa}
                </span>
                <span className="hidden items-center gap-1 text-sm text-muted-foreground sm:flex">
                  <Eye className="h-4 w-4" /> {p.jumlah_views}
                </span>
              </div>
            ))}
          </Panel>
        ) : (
          <EmptyState
            icon={MessageCircle}
            title="Belum ada klik WhatsApp"
            description="Statistik akan muncul saat pembeli mulai menghubungimu. Pastikan produkmu sudah tayang."
            action={
              <Link href="/dashboard/produk/tambah" className={buttonVariants({ variant: "outline" })}>
                Tambah produk pertama
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
