import type { ReactNode } from "react";
import "@/styles/demo.css";

/* The theme builder's and Themes page's frames: Adire UI in its default theme, which their theme goes over. */
export default function DefaultThemePreviewLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
