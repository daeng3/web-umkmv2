import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Seller } from "@/lib/types";

/** The authenticated auth user (or null). Verified against the auth server. */
export async function getUser() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}

export async function getMyProfile(): Promise<Profile | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    return (data as Profile) ?? null;
  } catch {
    return null;
  }
}

export async function getMySeller(): Promise<Seller | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data } = await supabase.from("sellers").select("*").eq("profile_id", user.id).maybeSingle();
    return (data as Seller) ?? null;
  } catch {
    return null;
  }
}

/** Full context for layouts: user + profile + (if penjual) seller row. */
export async function getSessionContext(): Promise<{
  user: Awaited<ReturnType<typeof getUser>>;
  profile: Profile | null;
  seller: Seller | null;
}> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { user: null, profile: null, seller: null };

    const [{ data: profile }, { data: seller }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("sellers").select("*").eq("profile_id", user.id).maybeSingle(),
    ]);

    return { user, profile: (profile as Profile) ?? null, seller: (seller as Seller) ?? null };
  } catch {
    return { user: null, profile: null, seller: null };
  }
}

/** Guard for /admin — redirects non-admins away. */
export async function requireAdmin(): Promise<Profile> {
  const profile = await getMyProfile();
  if (!profile) redirect("/login?next=/admin");
  if (profile.role !== "super_admin") redirect("/");
  return profile;
}
