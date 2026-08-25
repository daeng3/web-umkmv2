import { getCategories } from "@/lib/queries";
import { PageHeader } from "@/components/panel-ui";
import { ProductForm } from "@/components/forms/product-form";
import { createProductAction } from "@/app/actions/product";

export default async function TambahProdukPage() {
  const categories = await getCategories();
  return (
    <div>
      <PageHeader title="Tambah Produk" description="Lengkapi detail produk lalu kirim untuk ditinjau admin." />
      <ProductForm mode="create" categories={categories} action={createProductAction} />
    </div>
  );
}
