"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Store,
  Users,
  PackageCheck,
  Tags,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { logoutAction } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; exact?: boolean };

const NAV: Record<"seller" | "admin", Item[]> = {
  seller: [
    { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/produk", label: "Produk", icon: Package },
    { href: "/dashboard/profil", label: "Profil Toko", icon: Store },
  ],
  admin: [
    { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, exact: true },
    { href: "/admin/penjual", label: "Penjual", icon: Users },
    { href: "/admin/produk", label: "Moderasi Produk", icon: PackageCheck },
    { href: "/admin/kategori", label: "Kategori", icon: Tags },
    { href: "/admin/pengaturan", label: "Pengaturan", icon: Settings },
  ],
};

export function PanelShell({
  variant,
  userName,
  children,
}: {
  variant: "seller" | "admin";
  userName?: string | null;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const items = NAV[variant];
  const isActive = (it: Item) => (it.exact ? pathname === it.href : pathname.startsWith(it.href));

  const nav = (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Menu panel">
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          onClick={() => setOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            isActive(it) ? "bg-primary text-primary-foreground" : "text-foreground/75 hover:bg-muted",
          )}
        >
          <it.icon className="h-5 w-5" />
          {it.label}
        </Link>
      ))}
    </nav>
  );

  const footer = (
    <div className="mt-auto space-y-1 border-t border-border pt-3">
      <Link
        href="/"
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/75 hover:bg-muted"
      >
        <ExternalLink className="h-5 w-5" /> Lihat situs
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10"
        >
          <LogOut className="h-5 w-5" /> Keluar
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-muted/40">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-border bg-background px-4 py-3 lg:hidden">
        <span className="text-sm font-semibold">{variant === "admin" ? "Panel Admin" : "Dashboard"}</span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
          className="grid h-9 w-9 place-items-center rounded-lg hover:bg-muted"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div className="mx-auto flex max-w-[1400px] gap-6 px-4 py-6 lg:px-6">
        {/* Desktop sidebar */}
        <aside className="sticky top-20 hidden h-[calc(100dvh-6rem)] w-60 shrink-0 flex-col rounded-xl border border-border bg-card p-3 shadow-card lg:flex">
          <div className="mb-4 px-2 pt-1">
            <Logo />
            {userName && <p className="mt-2 truncate text-xs text-muted-foreground">{userName}</p>}
          </div>
          {nav}
          {footer}
        </aside>

        {/* Mobile drawer */}
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-foreground/40" onClick={() => setOpen(false)} />
            <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-card p-4 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <Logo />
                <button onClick={() => setOpen(false)} aria-label="Tutup" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-muted">
                  <X className="h-5 w-5" />
                </button>
              </div>
              {nav}
              {footer}
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
