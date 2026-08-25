import { StaticPageView, staticMetadata } from "@/components/static-page";

export const generateMetadata = () => staticMetadata("syarat-ketentuan");
export default function Page() {
  return <StaticPageView slug="syarat-ketentuan" />;
}
