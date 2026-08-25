import Link from "next/link";
import { Store, MapPin, ChevronRight } from "lucide-react";
import type { SellerWithCategory } from "@/lib/types";
import { storagePublicUrl, truncate } from "@/lib/utils";

export function SellerCard({ seller }: { seller: SellerWithCategory }) {
  const logo = storagePublicUrl("seller-logos", seller.logo_url);
  return (
    <Link
      href={`/toko/${seller.slug}`}
      className="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
    >
      <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-primary">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="h-full w-full object-cover" />
        ) : (
          <Store className="h-7 w-7" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold text-foreground group-hover:text-primary">
          {seller.nama_usaha}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {seller.kategori_usaha && (
            <span className="rounded-full bg-muted px-2 py-0.5 font-medium">
              {seller.kategori_usaha.nama}
            </span>
          )}
          {seller.wilayah && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {seller.wilayah}
            </span>
          )}
        </div>
        {seller.deskripsi && (
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
            {truncate(seller.deskripsi, 120)}
          </p>
        )}
      </div>
      <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
    </Link>
  );
}
