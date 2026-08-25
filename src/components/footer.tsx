import Link from "next/link";
import { Instagram, Facebook, Mail, MessageCircle } from "lucide-react";
import { Logo } from "@/components/logo";
import { ContourDivider } from "@/components/contour";
import { getSiteSettings, settingStr } from "@/lib/queries";
import { normalizeWhatsapp } from "@/lib/utils";

export async function Footer() {
  const settings = await getSiteSettings();
  const social = (settings.social as Record<string, string>) ?? {};
  const email = settingStr(settings, "contact_email");
  const waRaw = settingStr(settings, "contact_whatsapp");
  const wa = waRaw ? normalizeWhatsapp(waRaw) : null;
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-20 bg-primary text-primary-foreground">
      <ContourDivider className="absolute inset-x-0 top-0 h-8 w-full -translate-y-1/2 text-accent/40" />
      <div className="container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="[&_span]:text-primary-foreground">
            <Logo />
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
            Etalase digital produk UMKM Panjalu dan sekitarnya. Jelajahi, temukan, lalu pesan langsung
            ke penjualnya lewat WhatsApp.
          </p>
        </div>

        <FooterCol title="Jelajah">
          <FooterLink href="/produk">Semua Produk</FooterLink>
          <FooterLink href="/toko">Direktori UMKM</FooterLink>
          <FooterLink href="/daftar-penjual">Daftar sebagai Penjual</FooterLink>
        </FooterCol>

        <FooterCol title="Informasi">
          <FooterLink href="/tentang">Tentang Kami</FooterLink>
          <FooterLink href="/cara-bergabung">Cara Bergabung</FooterLink>
          <FooterLink href="/syarat-ketentuan">Syarat &amp; Ketentuan</FooterLink>
          <FooterLink href="/kebijakan-privasi">Kebijakan Privasi</FooterLink>
        </FooterCol>

        <FooterCol title="Kontak">
          {email && (
            <a href={`mailto:${email}`} className="inline-flex items-center gap-2 hover:text-white">
              <Mail className="h-4 w-4" /> {email}
            </a>
          )}
          {wa && (
            <a href={`https://wa.me/${wa}`} className="inline-flex items-center gap-2 hover:text-white">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          )}
          <div className="mt-2 flex gap-3">
            {social.instagram && (
              <a href={social.instagram} aria-label="Instagram" className="hover:text-white">
                <Instagram className="h-5 w-5" />
              </a>
            )}
            {social.facebook && (
              <a href={social.facebook} aria-label="Facebook" className="hover:text-white">
                <Facebook className="h-5 w-5" />
              </a>
            )}
          </div>
          {!email && !wa && !social.instagram && !social.facebook && (
            <p className="text-sm text-primary-foreground/60">
              Kontak resmi dapat diatur oleh admin di menu Pengaturan.
            </p>
          )}
        </FooterCol>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-xs text-primary-foreground/60 sm:flex-row">
          <p>
            © {year} UMKM Panjalu. Bukan platform transaksi — pemesanan dilakukan langsung via WhatsApp.
          </p>
          <p>Dibuat untuk UMKM Panjalu 🌿</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-primary-foreground">{title}</h3>
      <div className="flex flex-col gap-2.5 text-sm text-primary-foreground/70">{children}</div>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="hover:text-white">
      {children}
    </Link>
  );
}
