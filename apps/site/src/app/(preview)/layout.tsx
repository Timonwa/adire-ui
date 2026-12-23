import type { ReactNode } from "react";
import { PreviewProviders } from "@/ui/providers/PreviewProviders";

/* A bare page for an iframe: no header, footer or mode provider, so the parent page sets the mode. */
export default function PreviewLayout({ children }: { children: ReactNode }) {
  return <PreviewProviders>{children}</PreviewProviders>;
}
