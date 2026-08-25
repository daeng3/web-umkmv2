import { createClient } from "@/lib/supabase/server";
import { getSiteSettings, settingStr } from "@/lib/queries";
import { PageHeader } from "@/components/panel-ui";
import { SettingsForm } from "@/components/forms/settings-form";
import { PageEditor } from "@/components/forms/page-editor";
import type { Page } from "@/lib/types";

const PAGE_SLUGS: { slug: string; fallbackTitle: string }[] = [
  { slug: "syarat-ketentuan", fallbackTitle: "Syarat & Ketentuan" },
  { slug: "kebijakan-privasi", fallbackTitle: "Kebijakan Privasi" },
];

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  const social = (settings.social as Record<string, string>) ?? {};

  const supabase = await createClient();
  const { data } = await supabase.from("pages").select("*");
  const pages = new Map(((data as Page[]) ?? []).map((p) => [p.slug, p]));

  return (
    <div>
      <PageHeader title="Pengaturan Situs" description="Identitas situs, kontak, SEO, dan halaman statis." />

      <SettingsForm
        values={{
          site_title: settingStr(settings, "site_title"),
          site_description: settingStr(settings, "site_description"),
          site_url: settingStr(settings, "site_url"),
          contact_email: settingStr(settings, "contact_email"),
          contact_whatsapp: settingStr(settings, "contact_whatsapp"),
          default_wa_template: settingStr(settings, "default_wa_template"),
          og_image: settingStr(settings, "og_image"),
          instagram: social.instagram ?? "",
          facebook: social.facebook ?? "",
          tiktok: social.tiktok ?? "",
        }}
      />

      <h2 className="mb-4 mt-10 text-lg font-bold text-foreground">Halaman Statis</h2>
      <div className="grid gap-5 lg:grid-cols-2">
        {PAGE_SLUGS.map(({ slug, fallbackTitle }) => {
          const page = pages.get(slug);
          return (
            <PageEditor key={slug} slug={slug} title={page?.title ?? fallbackTitle} body={page?.body ?? ""} />
          );
        })}
      </div>
    </div>
  );
}
