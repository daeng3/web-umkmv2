export function Logo({ withText = true }: { withText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <svg width="20" height="20" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <ellipse cx="20" cy="23" rx="14" ry="9.5" stroke="currentColor" strokeWidth="2.2" />
          <ellipse cx="20" cy="21.5" rx="8.5" ry="5.8" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="20" cy="20.5" r="2.4" fill="currentColor" />
        </svg>
      </span>
      {withText && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-base font-extrabold tracking-tight text-foreground">
            UMKM Panjalu
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Katalog Produk Lokal
          </span>
        </span>
      )}
    </span>
  );
}
