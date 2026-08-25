import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { RegisterSellerForm } from "@/components/forms/register-form";
import { getCategories } from "@/lib/queries";
import { getMyProfile } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Daftar sebagai Penjual",
  description: "Daftarkan UMKM-mu di UMKM Panjalu dan tampilkan produkmu ke lebih banyak pembeli.",
};

export default async function DaftarPenjualPage() {
  const profile = await getMyProfile();
  if (profile) redirect(profile.role === "super_admin" ? "/admin" : "/dashboard");

  const categories = await getCategories();

  return (
    <AuthShell
      title="Daftar sebagai Penjual"
      subtitle="Gratis, tanpa komisi. Akun ditinjau admin sebelum tayang."
      wide
    >
      <RegisterSellerForm categories={categories} />
    </AuthShell>
  );
}
