"use client";

import { createClient } from "@/lib/supabase/client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MessageCircle } from "lucide-react";

/**
 * Opens the seller's WhatsApp with a prefilled message and records the click.
 * The counter bump is best-effort (SECURITY DEFINER RPC) and never blocks the
 * redirect — if it fails, the user still reaches WhatsApp.
 */
export function WhatsAppButton({
  productId,
  href,
  size = "lg",
  className,
  label = "Pesan via WhatsApp",
}: {
  productId?: string;
  href: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}) {
  function recordClick() {
    if (!productId) return;
    try {
      const supabase = createClient();
      void supabase.rpc("increment_product_wa_click", { p_id: productId });
    } catch {
      /* best-effort */
    }
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={recordClick}
      className={cn(buttonVariants({ variant: "whatsapp", size }), "w-full", className)}
    >
      <MessageCircle className="h-5 w-5" />
      {label}
    </a>
  );
}
