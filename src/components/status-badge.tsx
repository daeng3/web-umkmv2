import { Badge } from "@/components/ui/badge";
import { PRODUCT_MODERATION, SELLER_STATUS, STOCK_STATUS } from "@/lib/constants";
import type { ProductModeration, SellerStatus, StockStatus } from "@/lib/types";

export function SellerStatusBadge({ status }: { status: SellerStatus }) {
  const s = SELLER_STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function ProductStatusBadge({ status }: { status: ProductModeration }) {
  const s = PRODUCT_MODERATION[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function StockBadge({ status }: { status: StockStatus }) {
  const s = STOCK_STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}
