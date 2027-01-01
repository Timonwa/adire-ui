import type { ReactNode } from "react";

/** A docs page's content, with the design's heading sizes over Adire UI's prose styles. */
export function DocsBody({ children }: { children: ReactNode }) {
  return (
    <div className="prose mt-8 max-w-none [&>h2]:mt-16 [&>h2]:text-2xl [&>h2]:font-semibold [&>h2]:tracking-tight [&>h3]:mt-8 [&>h3]:text-lg [&>h3]:font-semibold">
      {children}
    </div>
  );
}
