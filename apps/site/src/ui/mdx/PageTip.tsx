import type { ReactNode } from "react";

/** A page's one tip, the first thing in its body: a short label, then a sentence or two of MDX. */
export function PageTip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="not-prose mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border bg-accent-soft px-3 py-2 text-sm text-text [&_a]:font-medium [&_a]:text-accent-text [&_a]:underline [&_a]:underline-offset-2 [&_code]:border-0 [&_code]:bg-transparent [&_code]:px-0 [&_p]:m-0">
      <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
        {label}
      </span>
      <div>{children}</div>
    </div>
  );
}
