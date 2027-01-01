import type { ReactNode } from "react";
import "@/styles/globals.css";

/* The landing page's frames load the site's own stylesheet, so a demo has the site's lilac from its first paint. */
export default function SiteThemePreviewLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
