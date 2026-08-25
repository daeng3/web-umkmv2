"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <h1 className="text-2xl font-bold text-foreground">Terjadi kesalahan</h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        Maaf, ada yang tidak beres saat memuat halaman ini. Coba muat ulang.
      </p>
      <Button className="mt-6" onClick={reset}>
        Coba lagi
      </Button>
    </div>
  );
}
