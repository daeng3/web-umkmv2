import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/produk",
    "/toko",
    "/tentang",
    "/cara-bergabung",
    "/syarat-ketentuan",
    "/kebijakan-privasi",
    "/daftar-penjual",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.6,
  }));

  try {
    const supabase = await createClient();
    const [products, sellers, categories] = await Promise.all([
      supabase
        .from("products")
        .select("slug, updated_at, sellers!inner(status)")
        .eq("status_moderasi", "aktif")
        .eq("is_active", true)
        .eq("is_hidden_by_admin", false)
        .eq("sellers.status", "active")
        .limit(2000),
      supabase.from("sellers").select("slug, updated_at").eq("status", "active").limit(2000),
      supabase.from("categories").select("slug"),
    ]);

    const productRoutes: MetadataRoute.Sitemap = (products.data ?? []).map((p) => ({
      url: `${SITE_URL}/produk/${(p as { slug: string }).slug}`,
      lastModified: (p as { updated_at?: string }).updated_at,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    const sellerRoutes: MetadataRoute.Sitemap = (sellers.data ?? []).map((s) => ({
      url: `${SITE_URL}/toko/${(s as { slug: string }).slug}`,
      lastModified: (s as { updated_at?: string }).updated_at,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const categoryRoutes: MetadataRoute.Sitemap = (categories.data ?? []).map((c) => ({
      url: `${SITE_URL}/kategori/${(c as { slug: string }).slug}`,
      changeFrequency: "weekly",
      priority: 0.5,
    }));

    return [...staticRoutes, ...categoryRoutes, ...sellerRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
