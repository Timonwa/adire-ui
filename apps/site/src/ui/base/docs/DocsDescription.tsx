import type { ReactNode } from "react";

/** A docs page's lead, under its title. */
export function DocsDescription({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 max-w-[40rem] text-base leading-relaxed text-muted sm:text-lg">
      {children}
    </p>
  );
}
