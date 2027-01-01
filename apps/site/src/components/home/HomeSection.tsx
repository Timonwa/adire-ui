import type { ReactNode } from "react";

/** A landing section at the page's full width, with the space above it. */
export function HomeSection({ children }: { children: ReactNode }) {
  return <section className="mx-auto max-w-6xl px-6 pt-36">{children}</section>;
}
