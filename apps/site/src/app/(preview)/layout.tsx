import type { ReactNode } from "react";
import { DemoProviders } from "@/components/demo/DemoProviders";

/* A bare page for an iframe: no header, footer or mode provider, so the parent page sets the mode.
   The root layout's ThemeModeScript gives it the reader's saved mode before paint, under the site's key.
   Each nested group loads its own stylesheet: (site-theme) the site's theme, (default-theme) Adire UI's default. */
export default function PreviewLayout({ children }: { children: ReactNode }) {
  return <DemoProviders>{children}</DemoProviders>;
}
