import { StaticPageView, staticMetadata } from "@/components/static-page";

export const generateMetadata = () => staticMetadata("kebijakan-privasi");
export default function Page() {
  return <StaticPageView slug="kebijakan-privasi" />;
}
