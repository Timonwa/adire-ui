import type { ReactNode } from "react";
import { Footer } from "@/ui/blocks/Footer";
import { Navbar } from "@/ui/blocks/Navbar";
import { SiteProviders } from "@/ui/providers/SiteProviders";

/** Every page's frame: the skip link, the navbar, the page in <main>, and the footer. */
export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteProviders>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-surface-raised px-3 py-2 text-sm font-medium text-heading shadow-3 focus:not-sr-only focus:fixed focus:start-4 focus:top-3"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </SiteProviders>
  );
}
