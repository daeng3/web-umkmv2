import { getMyProfile } from "@/lib/auth";
import { NavbarClient } from "@/components/navbar-client";
import type { UserRole } from "@/lib/types";

export async function Navbar() {
  let role: UserRole | null = null;
  try {
    const profile = await getMyProfile();
    role = profile?.role ?? null;
  } catch {
    role = null;
  }
  return <NavbarClient role={role} />;
}
