import type { ReactNode } from "react";
import "@/styles/demo-site.css";

/* Story and landing frames: the latest release in the site's own theme, set in CSS so the first paint has it. */
export default function SiteThemePreviewLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
