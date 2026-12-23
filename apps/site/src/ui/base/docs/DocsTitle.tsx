import type { ReactNode } from "react";

/** A docs page's title, the one h1, which search reads as the result's name. */
export function DocsTitle({ children }: { children: ReactNode }) {
  return (
    <h1
      data-pagefind-meta="title"
      className="mt-6 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl"
    >
      {children}
    </h1>
  );
}
