import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** A value of `orientation`: a line across the width, or one down the height of a row. */
export type SeparatorOrientation = "horizontal" | "vertical";

/** Separator's props, plus a `<div>`'s attributes. */
export interface SeparatorProps extends ComponentProps<"div"> {
  /** Whether the line runs across, between stacked content, or down, between items in a row. */
  orientation?: SeparatorOrientation;
  /**
   * Announces the line as a separator, for a break that means something, such as between
   * two groups of settings. Without it the line is hidden from screen readers. A separator
   * with `label` is always announced, since the label is text the reader sees.
   */
  semantic?: boolean;
  /** Text centered on the line, such as "or", which also names the separator. Horizontal only. */
  label?: ReactNode;
}

/* forced-colors drops background colors, which would erase the line itself. */
const LINE = "bg-border forced-colors:bg-[CanvasText]";

/** A line in your theme's border color that divides content, across or down, with optional text in the middle. */
export function Separator({
  orientation = "horizontal",
  semantic = false,
  label,
  className,
  ...props
}: SeparatorProps) {
  /* useId is one of the hooks a server component may call, so this stays server-safe. */
  const labelId = useId();
  const isLabeled = Boolean(label) && orientation === "horizontal";
  /* A labeled divider is never hidden: its label is visible content, so
	   aria-hidden would hide real text from assistive tech. */
  const isDecorative = !isLabeled && !semantic;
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
        /* The separator: the line, or the row holding the label and its two lines. */
        data-slot="separator"
        className={cn("flex items-center gap-3", className)}
        {...a11y}
        {...props}
      >
        <span className={cn("h-px flex-1", LINE)} />
        <span
          id={labelId}
          /* The text in the middle of the line, with `label`. */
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
      /* The separator: the line, or the row holding the label and its two lines. */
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
