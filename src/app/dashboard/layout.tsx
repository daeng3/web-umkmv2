import { redirect } from "next/navigation";
import { getSessionContext } from "@/lib/auth";
import { PanelShell } from "@/components/panel-shell";
import { SellerStatusScreen } from "@/components/seller-status-screen";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, seller } = await getSessionContext();

  if (!user) redirect("/login?next=/dashboard");
  if (profile?.role === "super_admin") redirect("/admin");

  // Only active sellers get the dashboard; everyone else sees their status.
  if (!seller || seller.status !== "active") {
    return <SellerStatusScreen seller={seller} />;
  }

  return (
    <PanelShell variant="seller" userName={seller.nama_usaha}>
      {children}
    </PanelShell>
  );
}
