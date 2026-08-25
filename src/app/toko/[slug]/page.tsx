import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Store, MapPin, Clock, Instagram, Facebook, PackageSearch } from "lucide-react";
import { getSellerBySlug, getSellerProducts } from "@/lib/queries";
import { ProductCard } from "@/components/product-card";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { EmptyState } from "@/components/empty-state";
import { buildWaLink, storagePublicUrl } from "@/lib/utils";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const seller = await getSellerBySlug(slug);
  if (!seller) return { title: "Toko tidak ditemukan" };
  return {
    title: seller.nama_usaha,
    description: seller.deskripsi?.slice(0, 155) ?? `Produk dari ${seller.nama_usaha} di UMKM Panjalu.`,
    alternates: { canonical: `/toko/${seller.slug}` },
    openGraph: {
      title: seller.nama_usaha,
      description: seller.deskripsi ?? undefined,
      images: seller.logo_url ? [{ url: storagePublicUrl("seller-logos", seller.logo_url)! }] : undefined,
    },
  };
}

export default async function TokoProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const seller = await getSellerBySlug(slug);
  if (!seller) notFound();

  const products = await getSellerProducts(seller.id);
  const logo = storagePublicUrl("seller-logos", seller.logo_url);
  const medsos = seller.medsos ?? {};
  const contactMsg = `Halo ${seller.nama_usaha}, saya menemukan toko Anda di umkmpanjalu.web.id dan ingin bertanya.`;
  const waHref = buildWaLink(seller.nomor_whatsapp, `${contactMsg}\n\n${SITE_URL}/toko/${seller.slug}`);

  return (
    <div>
      {/* Store header */}
      <section className="border-b border-border bg-muted/50">
        <div className="container py-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <span className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary/10 text-primary shadow-sm">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt={`Logo ${seller.nama_usaha}`} className="h-full w-full object-cover" />
              ) : (
                <Store className="h-10 w-10" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-extrabold text-foreground">{seller.nama_usaha}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {seller.wilayah && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" /> {seller.wilayah}
                  </span>
                )}
                {seller.jam_operasional && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4" /> {seller.jam_operasional}
                  </span>
                )}
              </div>
              {(medsos.instagram || medsos.facebook) && (
                <div className="mt-3 flex gap-3">
                  {medsos.instagram && (
                    <a href={medsos.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-muted-foreground hover:text-primary">
                      <Instagram className="h-5 w-5" />
                    </a>
                  )}
                  {medsos.facebook && (
                    <a href={medsos.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-muted-foreground hover:text-primary">
                      <Facebook className="h-5 w-5" />
                    </a>
                  )}
                </div>
              )}
            </div>
            <div className="w-full sm:w-56">
              <WhatsAppButton href={waHref} label="Hubungi Toko" />
            </div>
          </div>

          {seller.deskripsi && (
            <p className="mt-6 max-w-3xl whitespace-pre-line leading-relaxed text-foreground/90">
              {seller.deskripsi}
            </p>
          )}
        </div>
      </section>

      {/* Products */}
      <section className="container py-10">
        <h2 className="mb-6 text-xl font-extrabold text-foreground">
          Produk {products.length > 0 && <span className="text-muted-foreground">({products.length})</span>}
        </h2>
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={PackageSearch}
            title="Belum ada produk"
            description="Toko ini belum menampilkan produk. Cek kembali nanti."
          />
        )}
      </section>
    </div>
  );
}
