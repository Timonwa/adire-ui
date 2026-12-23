import { SiteProviders } from "@/ui/providers/SiteProviders";
import "@/styles/globals.css";

/* Every site page's stylesheet and providers, mounted once so the mode and search survive
   moving between the pages and the builder. (preview) stays outside: its frames load the release's CSS. */
export default function SiteGroupLayout({ children }: LayoutProps<"/">) {
  return <SiteProviders>{children}</SiteProviders>;
}
