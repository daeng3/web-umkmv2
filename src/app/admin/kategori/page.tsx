import { getCategories } from "@/lib/queries";
import { PageHeader, Panel } from "@/components/panel-ui";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmButton } from "@/components/confirm-button";
import { CategoryAddForm } from "@/components/forms/category-add-form";
import { renameCategoryAction, deleteCategoryAction } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

export default async function AdminCategoriesPage() {
  const categories = await getCategories();
  const nameById = new Map(categories.map((c) => [c.id, c.nama]));

  return (
    <div>
      <PageHeader title="Kategori" description="Kelola kategori produk & usaha." />

      <div className="mb-6">
        <CategoryAddForm categories={categories} />
      </div>

      <Panel className="divide-y divide-border">
        {categories.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
            <form action={renameCategoryAction} className="flex flex-1 items-center gap-2">
              <input type="hidden" name="id" value={c.id} />
              <Input name="nama" defaultValue={c.nama} className="max-w-xs" />
              {c.parent_id && (
                <span className="text-xs text-muted-foreground">
                  sub dari {nameById.get(c.parent_id) ?? "—"}
                </span>
              )}
              <span className="text-xs text-muted-foreground">/{c.slug}</span>
              <Button type="submit" variant="outline" size="sm">Simpan</Button>
            </form>
            <form action={deleteCategoryAction}>
              <input type="hidden" name="id" value={c.id} />
              <ConfirmButton
                confirmText={`Hapus kategori "${c.nama}"? Gagal jika masih ada produk memakainya.`}
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-destructive hover:bg-destructive/10")}
              >
                Hapus
              </ConfirmButton>
            </form>
          </div>
        ))}
        {categories.length === 0 && (
          <p className="p-8 text-center text-sm text-muted-foreground">Belum ada kategori.</p>
        )}
      </Panel>

      <p className="mt-4 text-xs text-muted-foreground">
        Kategori yang masih digunakan produk tidak dapat dihapus — pindahkan produknya terlebih dahulu.
        Mengganti nama tidak mengubah URL (slug) demi menjaga tautan yang sudah tersebar.
      </p>
    </div>
  );
}
