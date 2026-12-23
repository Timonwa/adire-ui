import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Footer } from "@/ui/blocks/Footer";
import { Navbar } from "@/ui/blocks/Navbar";

/** Every page's frame: the skip link, the navbar, the page in <main>, and the footer, which a `fill` page leaves out.
    It renders inside `SiteProviders`, which the `(site)` layout mounts once. */
export function SiteLayout({
  children,
  fill = false,
}: {
  children: ReactNode;
  fill?: boolean;
}) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-surface-raised px-3 py-2 text-sm font-medium text-heading shadow-3 focus:not-sr-only focus:fixed focus:start-4 focus:top-3"
      >
        Skip to content
      </a>
      <Navbar />
      <main
        id="main"
        className={cn(
          "flex-1",
          /* The screen under the navbar: its 4rem bar and 1px border. */
          fill && "flex h-[calc(100dvh-4rem-1px)] flex-none flex-col",
        )}
      >
        {children}
      </main>
      {!fill && <Footer />}
    </>
  );
}
