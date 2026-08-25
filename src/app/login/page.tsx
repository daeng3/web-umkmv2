import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/forms/login-form";
import { getMyProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Masuk" };

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function LoginPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;

  // Already signed in? Send them where they belong.
  const profile = await getMyProfile();
  if (profile) redirect(profile.role === "super_admin" ? "/admin" : "/dashboard");

  return (
    <AuthShell title="Masuk" subtitle="Kelola toko dan produkmu di dashboard.">
      <LoginForm next={str(sp.next) || undefined} authError={str(sp.error) === "auth"} />
    </AuthShell>
  );
}
