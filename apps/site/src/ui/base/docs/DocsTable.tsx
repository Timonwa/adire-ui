import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/* The design's table: a rounded frame, a subtle header row, raised rows and a rule between them. MDX tables
   and the generated props and exports tables all use these parts, so every table looks the same. */

export function DocsTable({
  className,
  children,
  ...props
}: ComponentProps<"table">) {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-border">
      <table className={cn("w-full text-start text-sm", className)} {...props}>
        {children}
      </table>
    </div>
  );
}

export function DocsTableHead({
  className,
  ...props
}: ComponentProps<"thead">) {
  return (
    <thead
      className={cn(
        "bg-bg-subtle text-xs text-muted [&_th]:border-border",
        className,
      )}
      {...props}
    />
  );
}

export function DocsTableBody({
  className,
  ...props
}: ComponentProps<"tbody">) {
  return (
    <tbody
      className={cn(
        "divide-y divide-border bg-surface-raised align-top",
        className,
      )}
      {...props}
    />
  );
}

export function DocsTableHeader({
  className,
  scope = "col",
  ...props
}: ComponentProps<"th">) {
  return (
    <th
      scope={scope}
      className={cn("px-4 py-2.5 text-start font-medium", className)}
      {...props}
    />
  );
}

export function DocsTableCell({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("px-4 py-3 text-muted", className)} {...props} />;
}
