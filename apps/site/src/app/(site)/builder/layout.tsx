import { SiteLayout } from "@/ui/layouts/SiteLayout";

/* The builder is a tool, not a page: it fills the screen under the navbar, with no footer. */
export default function BuilderLayout({ children }: LayoutProps<"/builder">) {
  return <SiteLayout fill>{children}</SiteLayout>;
}
