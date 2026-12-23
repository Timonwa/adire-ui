import { SiteLayout } from "@/ui/layouts/SiteLayout";

export default function PagesLayout({ children }: LayoutProps<"/">) {
  return <SiteLayout>{children}</SiteLayout>;
}
