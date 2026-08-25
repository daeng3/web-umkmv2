// Public Supabase env, read once with safe fallbacks so an empty/missing value
// can never reach `new URL()` inside the Supabase client (which would crash the
// Vercel build). At runtime with real values these are used as-is; with blanks
// the app still builds and simply renders empty states until env is fixed.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "https://placeholder.supabase.co";

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "placeholder-anon-key";
