import Link from "next/link";
import { MapPin, MessageCircle, Store, Lock, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, Panel } from "@/components/panel-ui";
import { EmptyState } from "@/components/empty-state";
import { SellerStatusBadge } from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmButton } from "@/components/confirm-button";
import { formatDate, cn } from "@/lib/utils";
import type { Seller, SellerStatus } from "@/lib/types";
import { SELLER_STATUS } from "@/lib/constants";
import {
  approveSellerAction,
  rejectSellerAction,
  suspendSellerAction,
  reactivateSellerAction,
} from "@/app/actions/admin";

type Row = Seller & { kategori_usaha: { nama: string } | null; profile: { nama_lengkap: string | null } | null };

const TABS: { value: string; label: string }[] = [
  { value: "", label: "Semua" },
  { value: "pending", label: "Menunggu" },
  { value: "active", label: "Aktif" },
  { value: "suspended", label: "Ditangguhkan" },
  { value: "rejected", label: "Ditolak" },
];

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminSellersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const status = str((await searchParams).status);
  const supabase = await createClient();
  let query = supabase
    .from("sellers")
    .select("*, kategori_usaha:categories(nama), profile:profiles(nama_lengkap)")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data } = await query;
  const sellers = (data as unknown as Row[]) ?? [];

  return (
    <div>
      <PageHeader title="Kelola Penjual" description="Setujui, tolak, atau tangguhkan akun UMKM." />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={t.value ? `/admin/penjual?status=${t.value}` : "/admin/penjual"}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              status === t.value ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/70 hover:bg-border",
            )}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {sellers.length === 0 ? (
        <EmptyState icon={Store} title="Tidak ada penjual" description="Belum ada penjual pada filter ini." />
      ) : (
        <div className="space-y-3">
          {sellers.map((s) => (
            <Panel key={s.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{s.nama_usaha}</h3>
                    <SellerStatusBadge status={s.status as SellerStatus} />
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {s.profile?.nama_lengkap && <>Pemilik: {s.profile.nama_lengkap} · </>}
                    {s.kategori_usaha?.nama ?? "Tanpa kategori"} · Daftar {formatDate(s.created_at)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {s.wilayah && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4" /> {s.wilayah}
                      </span>
                    )}
                    <a href={`https://wa.me/${s.nomor_whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-primary">
                      <MessageCircle className="h-4 w-4" /> {s.nomor_whatsapp}
                    </a>
                    {s.status === "active" && (
                      <Link href={`/toko/${s.slug}`} className="inline-flex items-center gap-1 hover:text-primary">
                        <ExternalLink className="h-4 w-4" /> Lihat toko
                      </Link>
                    )}
                  </div>
                  {s.alamat && (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Lock className="h-3 w-3" /> {s.alamat}
                    </p>
                  )}
                  {s.status === "rejected" && s.alasan_reject && (
                    <p className="mt-2 text-sm text-destructive">Alasan tolak: {s.alasan_reject}</p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2">
                  {(s.status === "pending" || s.status === "rejected") && (
                    <form action={approveSellerAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <Button type="submit" size="sm">Setujui</Button>
                    </form>
                  )}
                  {s.status === "active" && (
                    <form action={suspendSellerAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <ConfirmButton
                        confirmText={`Tangguhkan ${s.nama_usaha}? Produknya akan disembunyikan dari publik.`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Tangguhkan
                      </ConfirmButton>
                    </form>
                  )}
                  {s.status === "suspended" && (
                    <form action={reactivateSellerAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <Button type="submit" size="sm">Aktifkan lagi</Button>
                    </form>
                  )}
                </div>
              </div>

              {s.status === "pending" && (
                <details className="mt-3 border-t border-border pt-3">
                  <summary className="cursor-pointer text-sm font-medium text-destructive">Tolak pendaftaran…</summary>
                  <form action={rejectSellerAction} className="mt-2 space-y-2">
                    <input type="hidden" name="id" value={s.id} />
                    <Textarea name="alasan" rows={2} placeholder="Alasan penolakan (akan dilihat penjual)" required />
                    <Button type="submit" variant="destructive" size="sm">Konfirmasi tolak</Button>
                  </form>
                </details>
              )}
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
