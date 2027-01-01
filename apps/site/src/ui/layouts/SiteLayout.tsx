import { SkipLink } from "@/ui/base/skip-link";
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
      <SkipLink />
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
