import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, Store, MapPin, Clock, ShieldCheck } from "lucide-react";
import { getProductBySlug, getRelatedProducts, getSiteSettings, settingStr } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";
import { ProductGallery } from "@/components/product-gallery";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { ProductCard } from "@/components/product-card";
import { StockBadge } from "@/components/status-badge";
import {
  hargaLabel,
  buildWaLink,
  renderWaTemplate,
  storagePublicUrl,
} from "@/lib/utils";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const DEFAULT_TPL =
  "Halo {nama_toko}, saya tertarik dengan produk *{nama_produk}* ({harga}) yang saya lihat di umkmpanjalu.web.id. Apakah masih tersedia?";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };

  const img = storagePublicUrl("product-images", product.images?.[0]?.path);
  const desc =
    product.deskripsi?.slice(0, 155) ??
    `${product.nama_produk} — ${hargaLabel(product.harga)} dari ${product.seller?.nama_usaha ?? "UMKM Panjalu"}.`;

  return {
    title: product.nama_produk,
    description: desc,
    alternates: { canonical: `/produk/${product.slug}` },
    openGraph: {
      title: product.nama_produk,
      description: desc,
      type: "website",
      images: img ? [{ url: img }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  // Best-effort view counter (only bumps for publicly-visible products).
  try {
    const supabase = await createClient();
    await supabase.rpc("increment_product_view", { p_id: product.id });
  } catch {
    /* ignore */
  }

  const settings = await getSiteSettings();
  const seller = product.seller;
  const tpl = seller?.template_pesan_whatsapp?.trim() || settingStr(settings, "default_wa_template", DEFAULT_TPL);
  const message = renderWaTemplate(tpl, {
    nama_produk: product.nama_produk,
    harga: hargaLabel(product.harga),
    nama_toko: seller?.nama_usaha ?? "",
  });
  const waHref = seller
    ? buildWaLink(seller.nomor_whatsapp, `${message}\n\n${SITE_URL}/produk/${product.slug}`)
    : "#";

  const related = seller ? await getRelatedProducts(seller.id, product.id) : [];
  const imageUrls = (product.images ?? [])
    .map((im) => storagePublicUrl("product-images", im.path))
    .filter(Boolean) as string[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.nama_produk,
    description: product.deskripsi ?? undefined,
    image: imageUrls.length ? imageUrls : undefined,
    category: product.category?.nama,
    brand: seller ? { "@type": "Brand", name: seller.nama_usaha } : undefined,
    ...(product.harga != null && {
      offers: {
        "@type": "Offer",
        price: product.harga,
        priceCurrency: "IDR",
        availability:
          product.status_stok === "habis"
            ? "https://schema.org/OutOfStock"
            : product.status_stok === "pre_order"
              ? "https://schema.org/PreOrder"
              : "https://schema.org/InStock",
        url: `${SITE_URL}/produk/${product.slug}`,
      },
    }),
  };

  return (
    <div className="container py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/produk" className="hover:text-primary">Produk</Link>
        {product.category && (
          <>
            <ChevronRight className="h-4 w-4" />
            <Link href={`/kategori/${product.category.slug}`} className="hover:text-primary">
              {product.category.nama}
            </Link>
          </>
        )}
        <ChevronRight className="h-4 w-4" />
        <span className="truncate font-medium text-foreground">{product.nama_produk}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery paths={(product.images ?? []).map((i) => i.path)} alt={product.nama_produk} />

        <div>
          {product.category && (
            <Link
              href={`/kategori/${product.category.slug}`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {product.category.nama}
            </Link>
          )}
          <h1 className="mt-2 text-3xl font-extrabold leading-tight text-foreground">
            {product.nama_produk}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="font-display text-3xl font-extrabold text-primary">
              {hargaLabel(product.harga)}
            </p>
            <StockBadge status={product.status_stok} />
          </div>

          {product.deskripsi && (
            <div className="mt-6">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Deskripsi
              </h2>
              <p className="whitespace-pre-line leading-relaxed text-foreground/90">{product.deskripsi}</p>
            </div>
          )}

          {/* WhatsApp CTA */}
          <div className="mt-8">
            <WhatsAppButton productId={product.id} href={waHref} />
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Kamu akan diarahkan ke WhatsApp penjual dengan pesan otomatis. Transaksi berlangsung di luar
              platform.
            </p>
          </div>

          {/* Store card */}
          {seller && (
            <Link
              href={`/toko/${seller.slug}`}
              className="mt-6 flex items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-primary">
                {seller.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={storagePublicUrl("seller-logos", seller.logo_url) ?? ""} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Store className="h-6 w-6" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 font-semibold text-foreground">
                  {seller.nama_usaha}
                  <ShieldCheck className="h-4 w-4 text-primary" aria-label="Terverifikasi" />
                </span>
                <span className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                  {seller.wilayah && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {seller.wilayah}
                    </span>
                  )}
                  {seller.jam_operasional && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {seller.jam_operasional}
                    </span>
                  )}
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
            </Link>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-extrabold text-foreground">Produk lain dari toko ini</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
