import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A docs page's content, with the design's heading sizes over Adire UI's prose styles. */
export function DocsBody({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "prose mt-8 max-w-none [&>h2]:mt-16 [&>h2]:text-2xl [&>h2]:font-semibold [&>h2]:tracking-tight [&>h3]:mt-8 [&>h3]:text-lg [&>h3]:font-semibold",
        className,
      )}
    >
      {children}
    </div>
  );
}
