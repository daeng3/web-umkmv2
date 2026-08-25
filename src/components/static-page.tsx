import type { Metadata } from "next";
import { getPage } from "@/lib/queries";

const FALLBACK: Record<string, string> = {
  tentang: "Tentang UMKM Panjalu",
  "syarat-ketentuan": "Syarat & Ketentuan",
  "kebijakan-privasi": "Kebijakan Privasi",
  "cara-bergabung": "Cara Bergabung sebagai Penjual",
};

export async function staticMetadata(slug: string): Promise<Metadata> {
  const page = await getPage(slug);
  const title = page?.title ?? FALLBACK[slug] ?? "Informasi";
  return {
    title,
    description: page?.body?.slice(0, 155),
    alternates: { canonical: `/${slug}` },
  };
}

export async function StaticPageView({ slug }: { slug: string }) {
  const page = await getPage(slug);
  const title = page?.title ?? FALLBACK[slug] ?? "Informasi";
  const body = page?.body ?? "Konten halaman ini belum tersedia.";

  return (
    <article className="container max-w-3xl py-12">
      <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">{title}</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-foreground/90">
        {body.split(/\n{2,}/).map((para, i) => (
          <p key={i} className="whitespace-pre-line">
            {para}
          </p>
        ))}
      </div>
      {page?.updated_at && (
        <p className="mt-10 text-xs text-muted-foreground">
          Terakhir diperbarui {new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(page.updated_at))}
        </p>
      )}
    </article>
  );
}
