import type { ProductModeration, SellerStatus, StockStatus } from "@/lib/types";

export type Tone = "neutral" | "success" | "warning" | "danger" | "info";

export const SELLER_STATUS: Record<SellerStatus, { label: string; tone: Tone }> = {
  pending: { label: "Menunggu Persetujuan", tone: "warning" },
  active: { label: "Aktif", tone: "success" },
  suspended: { label: "Ditangguhkan", tone: "danger" },
  rejected: { label: "Ditolak", tone: "danger" },
};

export const PRODUCT_MODERATION: Record<ProductModeration, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "neutral" },
  menunggu_review: { label: "Menunggu Review", tone: "warning" },
  aktif: { label: "Tayang", tone: "success" },
  ditolak: { label: "Ditolak", tone: "danger" },
};

export const STOCK_STATUS: Record<StockStatus, { label: string; tone: Tone }> = {
  tersedia: { label: "Tersedia", tone: "success" },
  habis: { label: "Stok Habis", tone: "danger" },
  pre_order: { label: "Pre-Order", tone: "info" },
};

export const STOCK_OPTIONS: { value: StockStatus; label: string }[] = [
  { value: "tersedia", label: "Tersedia" },
  { value: "habis", label: "Stok Habis" },
  { value: "pre_order", label: "Pre-Order" },
];

export const PRODUCT_SORTS = {
  terbaru: "Terbaru",
  termurah: "Harga Termurah",
  termahal: "Harga Termahal",
  populer: "Terpopuler",
} as const;
export type ProductSort = keyof typeof PRODUCT_SORTS;

export const MAX_PRODUCT_IMAGES = 5;
export const PRODUCTS_PER_PAGE = 12;

export const PUBLIC_NAV = [
  { href: "/produk", label: "Produk" },
  { href: "/toko", label: "Direktori UMKM" },
  { href: "/tentang", label: "Tentang" },
  { href: "/cara-bergabung", label: "Cara Bergabung" },
];
