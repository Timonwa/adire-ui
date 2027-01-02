import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** The values of `orientation`: a line across the width, or one down the height of a row. */
export const SEPARATOR_ORIENTATIONS = ["horizontal", "vertical"] as const;
/** A value of `orientation`: `horizontal` across the width, or `vertical` down a row. */
export type SeparatorOrientation = (typeof SEPARATOR_ORIENTATIONS)[number];

/** The values of `variant`: how the line is drawn. */
export const SEPARATOR_VARIANTS = ["solid", "dashed", "dotted"] as const;
/** A value of `variant`: a `solid`, `dashed`, or `dotted` line. */
export type SeparatorVariant = (typeof SEPARATOR_VARIANTS)[number];

/** The values of `thickness`: how heavy the line is. */
export const SEPARATOR_THICKNESSES = ["thin", "medium", "thick"] as const;
/** A value of `thickness`: `thin` (1px), `medium` (2px), or `thick` (4px). */
export type SeparatorThickness = (typeof SEPARATOR_THICKNESSES)[number];

/** The values of `labelPlacement`: where the label sits along the line. */
export const SEPARATOR_LABEL_PLACEMENTS = ["center", "start", "end"] as const;
/** A value of `labelPlacement`: `center`, or at the line's `start` or `end`. */
export type SeparatorLabelPlacement =
  (typeof SEPARATOR_LABEL_PLACEMENTS)[number];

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
  /** Text on the line, such as "or", which also names the separator. A vertical separator ignores it. */
  label?: ReactNode;
  /**
   * Where `label` sits along the line.
   * @default "center"
   */
  labelPlacement?: SeparatorLabelPlacement;
  /**
   * How the line is drawn.
   * @default "solid"
   */
  variant?: SeparatorVariant;
  /**
   * How heavy the line is.
   * @default "thin"
   */
  thickness?: SeparatorThickness;
  /** Pulls the line in from both ends, such as between items in a padded list. */
  inset?: boolean;
}

/* Borders, not fills: a dashed or dotted line needs a border style, and forced colors
   keeps a border's color where it drops a background. */
const STYLE_CLASSES: Record<SeparatorVariant, string> = {
  solid: "border-solid",
  dashed: "border-dashed",
  dotted: "border-dotted",
};

const THICKNESS_CLASSES: Record<
  SeparatorOrientation,
  Record<SeparatorThickness, string>
> = {
  horizontal: { thin: "border-t", medium: "border-t-2", thick: "border-t-4" },
  vertical: { thin: "border-s", medium: "border-s-2", thick: "border-s-4" },
};

/** A line in your theme's border color that divides content, across or down, with optional text on it. */
export function Separator({
  orientation = "horizontal",
  semantic = false,
  label,
  labelPlacement = "center",
  variant = "solid",
  thickness = "thin",
  inset = false,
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
  const line = cn(
    "border-border",
    STYLE_CLASSES[variant],
    THICKNESS_CLASSES[orientation][thickness],
  );

  if (isLabeled) {
    return (
      <div
        /* The separator: the line, or the row holding the label and its lines. */
        data-slot="separator"
        className={cn("flex items-center gap-3", inset && "mx-4", className)}
        {...a11y}
        {...props}
      >
        <span
          className={cn(
            line,
            labelPlacement === "start" ? "w-4 shrink-0" : "flex-1",
          )}
        />
        <span
          id={labelId}
          /* The text on the line, with `label`. */
          data-slot="separator-label"
          className="shrink-0 text-sm text-subtle"
        >
          {label}
        </span>
        <span
          className={cn(
            line,
            labelPlacement === "end" ? "w-4 shrink-0" : "flex-1",
          )}
        />
      </div>
    );
  }

  return (
    <div
      /* The separator: the line, or the row holding the label and its lines. */
      data-slot="separator"
      className={cn(
        "shrink-0",
        line,
        orientation === "horizontal"
          ? cn("w-full", inset && "mx-4 w-auto")
          : cn("h-full min-h-4 self-stretch", inset && "my-2"),
        className,
      )}
      {...a11y}
      {...props}
    />
  );
}
