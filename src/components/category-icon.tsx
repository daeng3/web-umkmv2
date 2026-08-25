import { Utensils, Scissors, Sprout, Wrench, Package, Tag } from "lucide-react";

const MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  kuliner: Utensils,
  "fashion-kerajinan": Scissors,
  "pertanian-hasil-bumi": Sprout,
  jasa: Wrench,
  lainnya: Package,
};

export function CategoryIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = MAP[slug] ?? Tag;
  return <Icon className={className} />;
}
