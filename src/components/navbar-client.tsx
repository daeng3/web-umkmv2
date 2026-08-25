"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, LayoutDashboard, ShieldCheck, Store } from "lucide-react";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { PUBLIC_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types";

export function NavbarClient({ role }: { role: UserRole | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="Beranda UMKM Panjalu" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {PUBLIC_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted",
                isActive(item.href) ? "text-primary" : "text-foreground/80",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <AuthActions role={role} />
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg text-foreground hover:bg-muted md:hidden"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="container flex flex-col gap-1 py-3" aria-label="Navigasi seluler">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium",
                  isActive(item.href) ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-muted",
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3" onClick={() => setOpen(false)}>
              <AuthActions role={role} full />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function AuthActions({ role, full }: { role: UserRole | null; full?: boolean }) {
  const w = full ? "w-full" : "";
  if (role === "super_admin") {
    return (
      <Link href="/admin" className={buttonVariants({ variant: "primary", className: w })}>
        <ShieldCheck className="h-4 w-4" /> Panel Admin
      </Link>
    );
  }
  if (role === "penjual") {
    return (
      <Link href="/dashboard" className={buttonVariants({ variant: "primary", className: w })}>
        <LayoutDashboard className="h-4 w-4" /> Dashboard
      </Link>
    );
  }
  return (
    <>
      <Link href="/login" className={buttonVariants({ variant: "ghost", className: w })}>
        Masuk
      </Link>
      <Link href="/daftar-penjual" className={buttonVariants({ variant: "primary", className: w })}>
        <Store className="h-4 w-4" /> Daftar Jual
      </Link>
    </>
  );
}
