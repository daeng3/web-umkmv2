import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

/** Resolve a valid absolute site URL, tolerating missing/blank/protocol-less env. */
function resolveSiteUrl(): string {
  let raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
    try {
      return new URL(raw).origin;
    } catch {
      /* fall through to default */
    }
  }
  return "http://localhost:3000";
}

const siteUrl = resolveSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "UMKM Panjalu — Katalog Produk UMKM Lokal",
    template: "%s · UMKM Panjalu",
  },
  description:
    "Katalog produk UMKM Panjalu. Temukan kuliner, kerajinan, dan hasil bumi lokal, lalu pesan langsung ke penjualnya via WhatsApp.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "UMKM Panjalu",
    url: siteUrl,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${display.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
