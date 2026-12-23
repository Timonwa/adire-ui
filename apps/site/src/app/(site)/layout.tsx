import { SiteLayout } from "@/ui/layouts/SiteLayout";

export default function SiteGroupLayout({ children }: LayoutProps<"/">) {
  return <SiteLayout>{children}</SiteLayout>;
}
