import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type {
  Category,
  Page,
  ProductCard,
  ProductDetail,
  Seller,
  SellerWithCategory,
} from "@/lib/types";
import { PRODUCTS_PER_PAGE, type ProductSort } from "@/lib/constants";

// Fields needed to render a product card in the public catalog.
const PRODUCT_CARD_SELECT = `
  *,
  seller:sellers!inner(id,nama_usaha,slug,nomor_whatsapp,wilayah,status),
  category:categories(id,nama,slug),
  images:product_images(id,product_id,path,is_primary,urutan)
`;

function sortImages<T extends { images?: { is_primary: boolean; urutan: number }[] }>(row: T): T {
  if (Array.isArray(row.images)) {
    row.images.sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.urutan - b.urutan);
  }
  return row;
}

// ------------------------------------------------------------ settings ------

export const getSiteSettings = cache(async (): Promise<Record<string, unknown>> => {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("key,value");
    const map: Record<string, unknown> = {};
    for (const row of data ?? []) map[(row as { key: string }).key] = (row as { value: unknown }).value;
    return map;
  } catch {
    return {};
  }
});

export function settingStr(map: Record<string, unknown>, key: string, fallback = ""): string {
  const v = map[key];
  return typeof v === "string" && v.length > 0 ? v : fallback;
}

// ---------------------------------------------------------- categories ------

export const getCategories = cache(async (): Promise<Category[]> => {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("categories").select("*").order("urutan");
    return (data as Category[]) ?? [];
  } catch {
    return [];
  }
});

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const cats = await getCategories();
  return cats.find((c) => c.slug === slug) ?? null;
}

// --------------------------------------------------------------- pages ------

export async function getPage(slug: string): Promise<Page | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("pages").select("*").eq("slug", slug).maybeSingle();
    return (data as Page) ?? null;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------ products ------

export interface ProductQuery {
  q?: string;
  categorySlug?: string;
  wilayah?: string;
  sort?: ProductSort;
  page?: number;
  limit?: number;
}

export async function listProducts(
  params: ProductQuery = {},
): Promise<{ items: ProductCard[]; count: number; page: number; pageCount: number }> {
  const page = Math.max(1, params.page ?? 1);
  const limit = params.limit ?? PRODUCTS_PER_PAGE;
  const from = (page - 1) * limit;

  try {
    const supabase = await createClient();
    let query = supabase
      .from("products")
      .select(PRODUCT_CARD_SELECT, { count: "exact" })
      .eq("status_moderasi", "aktif")
      .eq("is_active", true)
      .eq("is_hidden_by_admin", false)
      .eq("seller.status", "active");

    if (params.q) query = query.ilike("nama_produk", `%${params.q}%`);
    if (params.wilayah) query = query.ilike("seller.wilayah", `%${params.wilayah}%`);

    if (params.categorySlug) {
      const cat = await getCategoryBySlug(params.categorySlug);
      if (cat) query = query.eq("category_id", cat.id);
      else return { items: [], count: 0, page, pageCount: 0 };
    }

    switch (params.sort) {
      case "termurah":
        query = query.order("harga", { ascending: true, nullsFirst: false });
        break;
      case "termahal":
        query = query.order("harga", { ascending: false, nullsFirst: false });
        break;
      case "populer":
        query = query.order("jumlah_klik_wa", { ascending: false });
        break;
      default:
        query = query.order("created_at", { ascending: false });
    }

    const { data, count } = await query.range(from, from + limit - 1);
    const items = ((data as unknown as ProductCard[]) ?? []).map(sortImages);
    const total = count ?? 0;
    return { items, count: total, page, pageCount: Math.ceil(total / limit) };
  } catch {
    return { items: [], count: 0, page, pageCount: 0 };
  }
}

export const getProductBySlug = cache(async (slug: string): Promise<ProductDetail | null> => {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("products")
      .select(
        `*, seller:sellers!inner(*), category:categories(*), images:product_images(*)`,
      )
      .eq("slug", slug)
      .eq("status_moderasi", "aktif")
      .eq("is_active", true)
      .eq("is_hidden_by_admin", false)
      .eq("seller.status", "active")
      .maybeSingle();
    if (!data) return null;
    return sortImages(data as unknown as ProductDetail);
  } catch {
    return null;
  }
});

export async function getRelatedProducts(sellerId: string, excludeId: string): Promise<ProductCard[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("products")
      .select(PRODUCT_CARD_SELECT)
      .eq("seller_id", sellerId)
      .eq("status_moderasi", "aktif")
      .eq("is_active", true)
      .eq("is_hidden_by_admin", false)
      .eq("seller.status", "active")
      .neq("id", excludeId)
      .limit(4);
    return ((data as unknown as ProductCard[]) ?? []).map(sortImages);
  } catch {
    return [];
  }
}

// ------------------------------------------------------------- sellers ------

export async function listSellers(params: { q?: string; categorySlug?: string } = {}): Promise<
  SellerWithCategory[]
> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("sellers")
      .select(`*, kategori_usaha:categories(*)`)
      .eq("status", "active")
      .order("nama_usaha");

    if (params.q) query = query.ilike("nama_usaha", `%${params.q}%`);
    if (params.categorySlug) {
      const cat = await getCategoryBySlug(params.categorySlug);
      if (cat) query = query.eq("kategori_usaha_id", cat.id);
      else return [];
    }
    const { data } = await query;
    return (data as unknown as SellerWithCategory[]) ?? [];
  } catch {
    return [];
  }
}

export async function getSellerBySlug(slug: string): Promise<Seller | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("sellers")
      .select("*")
      .eq("slug", slug)
      .eq("status", "active")
      .maybeSingle();
    return (data as Seller) ?? null;
  } catch {
    return null;
  }
}

export async function getSellerProducts(sellerId: string): Promise<ProductCard[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("products")
      .select(PRODUCT_CARD_SELECT)
      .eq("seller_id", sellerId)
      .eq("status_moderasi", "aktif")
      .eq("is_active", true)
      .eq("is_hidden_by_admin", false)
      .eq("seller.status", "active")
      .order("created_at", { ascending: false });
    return ((data as unknown as ProductCard[]) ?? []).map(sortImages);
  } catch {
    return [];
  }
}

// -------------------------------------------------------- home summary ------

export async function getHomeData() {
  const [settings, categories, latest, sellerCount] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    listProducts({ sort: "terbaru", limit: 8 }),
    countActiveSellers(),
  ]);
  return {
    settings,
    categories,
    latest: latest.items,
    productCount: latest.count,
    sellerCount,
  };
}

async function countActiveSellers(): Promise<number> {
  try {
    const supabase = await createClient();
    const { count } = await supabase
      .from("sellers")
      .select("id", { count: "exact", head: true })
      .eq("status", "active");
    return count ?? 0;
  } catch {
    return 0;
  }
}

/** Lightweight public counters for marketing pages (no row payloads). */
export async function getPublicStats(): Promise<{
  productCount: number;
  sellerCount: number;
  categoryCount: number;
}> {
  try {
    const supabase = await createClient();
    const [prod, sell, cat] = await Promise.all([
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("status_moderasi", "aktif")
        .eq("is_active", true)
        .eq("is_hidden_by_admin", false),
      supabase.from("sellers").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("categories").select("id", { count: "exact", head: true }),
    ]);
    return {
      productCount: prod.count ?? 0,
      sellerCount: sell.count ?? 0,
      categoryCount: cat.count ?? 0,
    };
  } catch {
    return { productCount: 0, sellerCount: 0, categoryCount: 0 };
  }
}
