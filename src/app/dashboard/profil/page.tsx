import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getMySeller } from "@/lib/auth";
import { getCategories, getSiteSettings, settingStr } from "@/lib/queries";
import { PageHeader } from "@/components/panel-ui";
import { ProfileForm } from "@/components/forms/profile-form";

const DEFAULT_TPL =
  "Halo {nama_toko}, saya tertarik dengan produk *{nama_produk}* ({harga}) yang saya lihat di umkmpanjalu.web.id. Apakah masih tersedia?";

export default async function ProfilPage() {
  const [seller, categories, settings] = await Promise.all([
    getMySeller(),
    getCategories(),
    getSiteSettings(),
  ]);

  return (
    <div>
      <PageHeader
        title="Profil Toko"
        description="Informasi ini tampil di halaman publik tokomu."
        action={
          seller && (
            <Link
              href={`/toko/${seller.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Lihat halaman toko <ExternalLink className="h-4 w-4" />
            </Link>
          )
        }
      />
      {seller && (
        <ProfileForm
          seller={seller}
          categories={categories}
          defaultTemplate={settingStr(settings, "default_wa_template", DEFAULT_TPL)}
        />
      )}
    </div>
  );
}
