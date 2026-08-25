import Link from "next/link";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { hargaLabel, storagePublicUrl, cn } from "@/lib/utils";
import { StockBadge } from "@/components/status-badge";

export function ProductCard({ product }: { product: ProductCardType }) {
  const primary = product.images?.[0];
  const src = storagePublicUrl("product-images", primary?.path);

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-shadow hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        {src ? (
          <Image
            src={src}
            alt={product.nama_produk}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ImageOff className="h-8 w-8" />
          </div>
        )}
        {product.status_stok !== "tersedia" && (
          <div className="absolute left-2 top-2">
            <StockBadge status={product.status_stok} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        {product.category && (
          <span className="mb-1 text-xs font-medium text-primary">{product.category.nama}</span>
        )}
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground group-hover:text-primary">
          {product.nama_produk}
        </h3>
        <p
          className={cn(
            "mt-1.5 font-display text-base font-bold",
            product.harga == null ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {hargaLabel(product.harga)}
        </p>
        {product.seller && (
          <p className="mt-auto pt-2.5 text-xs text-muted-foreground">
            <span className="font-medium text-foreground/80">{product.seller.nama_usaha}</span>
            {product.seller.wilayah ? ` · ${product.seller.wilayah}` : ""}
          </p>
        )}
      </div>
    </Link>
  );
}
