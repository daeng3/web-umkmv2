import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes with conflict resolution. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ---------------------------------------------------------------- currency ---

/** "Rp 25.000". Returns the fallback label when price is null/undefined. */
export function hargaLabel(harga: number | null | undefined): string {
  if (harga == null) return "Hubungi untuk Harga";
  return formatRupiah(harga);
}

export function formatRupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

// -------------------------------------------------------------------- slug ---

/** Turn arbitrary text into a URL-safe slug. */
export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "") // strip accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // drop non-alnum
    .replace(/[\s_-]+/g, "-") // collapse whitespace/underscores to single dash
    .replace(/^-+|-+$/g, "") // trim leading/trailing dashes
    .slice(0, 60);
}

/** Candidate generator: attempt 0 = clean slug, later attempts add a suffix. */
export function slugCandidate(base: string, attempt: number): string {
  const s = slugify(base) || "item";
  if (attempt === 0) return s;
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${s}-${suffix}`;
}

// ---------------------------------------------------------------- whatsapp ---

/**
 * Normalise an Indonesian phone number to wa.me form: digits only, country
 * code 62, no leading zero. Returns null if it doesn't look like a phone.
 */
export function normalizeWhatsapp(input: string): string | null {
  let digits = input.replace(/[^\d+]/g, "");
  digits = digits.replace(/^\+/, "");
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  else if (digits.startsWith("8")) digits = "62" + digits;
  // now expect 62 + 8..15 digits
  if (!/^62\d{8,15}$/.test(digits)) return null;
  return digits;
}

/** Render a seller WA template with the fixed placeholder set. */
export function renderWaTemplate(
  template: string,
  vars: { nama_produk: string; harga: string; nama_toko: string },
): string {
  return template
    .replaceAll("{nama_produk}", vars.nama_produk)
    .replaceAll("{harga}", vars.harga)
    .replaceAll("{nama_toko}", vars.nama_toko);
}

/** Build a wa.me deep link with URL-encoded prefilled text. */
export function buildWaLink(nomor: string, text: string): string {
  return `https://wa.me/${nomor}?text=${encodeURIComponent(text)}`;
}

// ----------------------------------------------------------------- storage ---

/** Public URL for an object in a public Supabase Storage bucket. */
export function storagePublicUrl(bucket: string, path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/${bucket}/${path}`;
}

// -------------------------------------------------------------------- misc ---

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max).trimEnd() + "…";
}
