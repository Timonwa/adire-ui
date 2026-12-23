import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type SeparatorOrientation = "horizontal" | "vertical";

export interface SeparatorProps extends ComponentProps<"div"> {
  orientation?: SeparatorOrientation;
  /**
   * Purely visual — hidden from screen readers (the default). Ignored when
   * `label` is set, since hiding a labeled divider would hide visible text.
   */
  decorative?: boolean;
  /** Centered text with a line each side — the "OR" divider. Horizontal only. */
  label?: ReactNode;
}

/* forced-colors drops background colors, which would erase the line itself. */
const LINE = "bg-border forced-colors:bg-[CanvasText]";

/** Token-colored dividing line — horizontal, vertical, or labeled. */
export function Separator({
  orientation = "horizontal",
  decorative,
  label,
  className,
  ...props
}: SeparatorProps) {
  /* useId is one of the hooks a server component may call, so this stays server-safe. */
  const labelId = useId();
  const isLabeled = Boolean(label) && orientation === "horizontal";
  /* A labeled divider is never hidden: its label is visible content, so
	   aria-hidden would hide real text from assistive tech. */
  const isDecorative = isLabeled ? false : (decorative ?? true);
  const a11y = isDecorative
    ? { "aria-hidden": true as const }
    : {
        role: "separator",
        "aria-orientation": orientation,
        /* A separator's content is presentational, so the label names it through
           aria-labelledby, whatever the label holds (4.1.2). */
        ...(isLabeled ? { "aria-labelledby": labelId } : {}),
      };

  if (isLabeled) {
    return (
      <div
        data-slot="separator"
        className={cn("flex items-center gap-3", className)}
        {...a11y}
        {...props}
      >
        <span className={cn("h-px flex-1", LINE)} />
        <span
          id={labelId}
          data-slot="separator-label"
          className="shrink-0 text-sm text-subtle"
        >
          {label}
        </span>
        <span className={cn("h-px flex-1", LINE)} />
      </div>
    );
  }

  return (
    <div
      data-slot="separator"
      className={cn(
        "shrink-0",
        LINE,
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
