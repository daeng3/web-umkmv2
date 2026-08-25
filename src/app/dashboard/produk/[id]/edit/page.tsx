import { notFound } from "next/navigation";
import { getCategories } from "@/lib/queries";
import { getMySeller } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/panel-ui";
import { ProductForm } from "@/components/forms/product-form";
import { updateProductAction } from "@/app/actions/product";
import { storagePublicUrl } from "@/lib/utils";
import type { Product, ProductImage } from "@/lib/types";

export default async function EditProdukPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seller = await getMySeller();
  const supabase = await createClient();

  const [categories, { data }] = await Promise.all([
    getCategories(),
    supabase
      .from("products")
      .select("*, images:product_images(id,path,is_primary,urutan)")
      .eq("id", id)
      .eq("seller_id", seller!.id)
      .maybeSingle(),
  ]);

  if (!data) notFound();
  const product = data as unknown as Product & { images: ProductImage[] };

  const existingImages = [...(product.images ?? [])]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.urutan - b.urutan)
    .map((im) => ({ id: im.id, url: storagePublicUrl("product-images", im.path)!, is_primary: im.is_primary }));

  return (
    <div>
      <PageHeader title="Edit Produk" description="Perbarui detail atau foto produkmu." />
      <ProductForm
        mode="edit"
        categories={categories}
        action={updateProductAction}
        initial={{
          id: product.id,
          nama_produk: product.nama_produk,
          category_id: product.category_id,
          harga: product.harga,
          status_stok: product.status_stok,
          deskripsi: product.deskripsi,
        }}
        existingImages={existingImages}
      />
    </div>
  );
}
