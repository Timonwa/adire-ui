import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type SeparatorOrientation = "horizontal" | "vertical";

export interface SeparatorProps extends ComponentProps<"div"> {
  orientation?: SeparatorOrientation;
  /**
   * Purely visual — hidden from screen readers (the default). Ignored when
   * `label` is set, since hiding a labeled divider would hide visible text.
   */
  decorative?: boolean;
  /** Centered text with a line each side — the "OR" divider. */
  label?: ReactNode;
}

/** Token-colored dividing line — horizontal, vertical, or labeled. */
export function Separator({
  orientation = "horizontal",
  decorative,
  label,
  className,
  ...props
}: SeparatorProps) {
  /* A labeled divider is never hidden: its label is visible content, so
	   aria-hidden would hide real text from assistive tech. */
  const isDecorative = label ? false : (decorative ?? true);
  const a11y = isDecorative
    ? { "aria-hidden": true as const }
    : {
        role: "separator",
        "aria-orientation": orientation,
        /* role="separator" takes no name from content, so the label is
				   announced only if it is also the element's aria-label. */
        ...(label && typeof label === "string" ? { "aria-label": label } : {}),
      };

  if (label && orientation === "horizontal") {
    return (
      <div
        data-slot="separator"
        className={cn("flex items-center gap-3", className)}
        {...a11y}
        {...props}
      >
        <span className="h-px flex-1 bg-border" />
        <span
          data-slot="separator-label"
          className="shrink-0 text-sm text-subtle"
        >
          {label}
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
    );
  }

  return (
    <div
      data-slot="separator"
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal"
          ? "h-px w-full"
          : "h-full min-h-4 w-px self-stretch",
        className,
      )}
      {...a11y}
      {...props}
    />
  );
}
