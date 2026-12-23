import type { ReactNode } from "react";
import "@/styles/demo.css";

/* The theme builder's frame: the latest release in Adire's default theme, which the builder's theme goes over. */
export default function DefaultThemePreviewLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
