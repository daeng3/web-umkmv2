// -----------------------------------------------------------------------------
// Domain types mirroring the Postgres schema (supabase/migrations).
// -----------------------------------------------------------------------------

export type UserRole = "super_admin" | "penjual";
export type SellerStatus = "pending" | "active" | "suspended" | "rejected";
export type ProductModeration = "draft" | "menunggu_review" | "aktif" | "ditolak";
export type StockStatus = "tersedia" | "habis" | "pre_order";

export interface Profile {
  id: string;
  role: UserRole;
  nama_lengkap: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  nama: string;
  slug: string;
  parent_id: string | null;
  urutan: number;
  created_at: string;
  updated_at: string;
}

export interface Seller {
  id: string;
  profile_id: string;
  nama_usaha: string;
  slug: string;
  deskripsi: string | null;
  logo_url: string | null;
  nomor_whatsapp: string;
  alamat: string | null; // PRIVATE — never rendered publicly
  wilayah: string | null; // PUBLIC
  kategori_usaha_id: string | null;
  medsos: Record<string, string>;
  jam_operasional: string | null;
  template_pesan_whatsapp: string | null;
  status: SellerStatus;
  alasan_reject: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  seller_id: string;
  category_id: string;
  nama_produk: string;
  slug: string;
  deskripsi: string | null;
  harga: number | null; // Rupiah; null => "Hubungi untuk Harga"
  status_stok: StockStatus;
  status_moderasi: ProductModeration;
  is_active: boolean;
  is_hidden_by_admin: boolean;
  alasan_reject: string | null;
  jumlah_views: number;
  jumlah_klik_wa: number;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  path: string;
  is_primary: boolean;
  urutan: number;
  created_at: string;
}

export interface Page {
  slug: string;
  title: string;
  body: string | null;
  updated_at: string;
}

// ---- Composite shapes returned by joined queries -----------------------------

export type SellerWithCategory = Seller & { kategori_usaha: Category | null };

export type ProductCard = Product & {
  seller: Pick<Seller, "id" | "nama_usaha" | "slug" | "nomor_whatsapp" | "wilayah"> | null;
  category: Pick<Category, "id" | "nama" | "slug"> | null;
  images: ProductImage[];
};

export type ProductDetail = Product & {
  seller: Seller | null;
  category: Category | null;
  images: ProductImage[];
};
