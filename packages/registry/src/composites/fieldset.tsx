import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import type { Size } from "@/lib/utils/scales";
import {
  FIELD_HELPER_CLASSES,
  GROUP_DESCRIPTION,
  GROUP_ERROR,
  TEXT_CLASSES,
  SUBTITLE_TEXT,
} from "@/lib/utils/scales";

/** A value of `size`: the legend's and the helper lines' text size and the gap between controls, from `xs` to `3xl`. */
export type FieldsetSize = Size;
/** The values of `layout`: one under another, side by side, or in equal columns. */
export const FIELDSET_LAYOUTS = ["stack", "row", "columns"] as const;
/** A value of `layout`: how the controls inside the group are arranged. */
export type FieldsetLayout = (typeof FIELDSET_LAYOUTS)[number];
/** The values of `variant`: no frame, or a border around the group with the legend set into it. */
export const FIELDSET_VARIANTS = ["plain", "outline"] as const;
/** A value of `variant`: whether the group has a frame. */
export type FieldsetVariant = (typeof FIELDSET_VARIANTS)[number];

const SIZES: Record<
  FieldsetSize,
  { legend: string; helper: string; gap: string }
> = {
  xs: {
    legend: TEXT_CLASSES.xs,
    helper: FIELD_HELPER_CLASSES.xs,
    gap: "gap-2",
  },
  sm: {
    legend: TEXT_CLASSES.sm,
    helper: FIELD_HELPER_CLASSES.sm,
    gap: "gap-2.5",
  },
  md: {
    legend: TEXT_CLASSES.md,
    helper: FIELD_HELPER_CLASSES.md,
    gap: "gap-3",
  },
  lg: {
    legend: TEXT_CLASSES.lg,
    helper: FIELD_HELPER_CLASSES.lg,
    gap: "gap-3.5",
  },
  xl: {
    legend: TEXT_CLASSES.xl,
    helper: FIELD_HELPER_CLASSES.xl,
    gap: "gap-4",
  },
  "2xl": {
    legend: TEXT_CLASSES["2xl"],
    helper: FIELD_HELPER_CLASSES["2xl"],
    gap: "gap-5",
  },
  "3xl": {
    legend: TEXT_CLASSES["3xl"],
    helper: FIELD_HELPER_CLASSES["3xl"],
    gap: "gap-6",
  },
};

const WIDEST_GAP = "1.5rem";

/** Fieldset's props, plus every `<fieldset>` attribute, such as `disabled`, which turns off every control inside. */
export interface FieldsetProps extends Omit<
  ComponentProps<"fieldset">,
  "children"
> {
  /** The group's name, rendered as its `<legend>`: the question its controls answer together, such as "Delivery address". */
  legend: ReactNode;
  /** A description under the legend for the whole group. Screen readers read it with the group's name, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message for the whole group, under the description. It sets `aria-invalid` on the `<fieldset>`, not on the controls inside. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Sets the text size of the legend and the lines under it, and the gap between controls. Each control keeps its own `size`. */
  size?: FieldsetSize;
  /**
   * How the controls are arranged: `stack` puts one under another, `row` puts them side
   * by side and wraps when there's no space, and `columns` lines them up in equal columns.
   */
  layout?: FieldsetLayout;
  /**
   * How many columns the `columns` layout has. It has fewer where a column would be
   * narrower than `minColumnWidth`, such as on a phone. Unset, it has as many as fit.
   */
  columns?: number;
  /** The narrowest a column gets in the `columns` layout, as a CSS length, such as `10rem`. */
  minColumnWidth?: string;
  /**
   * How the group is framed: `plain` has no border, and `outline` draws one with the
   * legend set into its top edge, to set the group apart from the fields around it.
   */
  variant?: FieldsetVariant;
  /** Hides the legend from view but keeps it for screen readers, for a group a heading nearby already names. */
  hideLegend?: boolean;
  /** The controls that answer the group's question, each with its own label. */
  children: ReactNode;
}

/**
 * A `<fieldset>` and `<legend>` around controls that answer one question together,
 * such as the lines of an address or a set of radios. A screen reader announces the
 * legend with each control inside it. For one control, use Field.
 */
export function Fieldset({
  legend,
  description,
  error,
  size = "md",
  layout = "stack",
  variant = "plain",
  hideLegend = false,
  columns,
  minColumnWidth = "12rem",
  className,
  children,
  "aria-describedby": consumerDescribedBy,
  ...props
}: FieldsetProps) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  /* `error={true}` marks the group invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const sizes = SIZES[size];
  /* The widest gap, so a column's share of the width never rounds up and drops the last one. */
  const columnShare = columns
    ? `max(${minColumnWidth}, (100% - ${columns - 1} * ${WIDEST_GAP}) / ${columns})`
    : minColumnWidth;

  /* The caller's ids first, then both lines, never one instead of the other: the
	   description carries the rule the group answers to, and an error appears exactly
	   when a reader needs that rule in front of them. */
  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  return (
    <fieldset
      /* The `<fieldset>` around the whole group. It takes `className`. */
      data-slot="fieldset"
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      /* min-w-0 defeats the browser's own `min-inline-size: min-content` on a
			   fieldset, which otherwise stops its contents ever scrolling or shrinking. */
      className={cn(
        "min-w-0",
        variant === "outline"
          ? "rounded-lg border border-border px-4 pt-2 pb-4"
          : "border-0 p-0",
        className,
      )}
      {...props}
    >
      <legend
        /* The `<legend>` that names the group. */
        data-slot="fieldset-legend"
        className={cn(
          SUBTITLE_TEXT,
          variant === "outline" ? "-ms-1 px-1" : "p-0",
          hideLegend ? "sr-only" : "mb-1.5",
          sizes.legend,
        )}
      >
        {legend}
      </legend>

      {description && (
        <p
          id={descriptionId}
          /* The description under the legend. */
          data-slot="fieldset-description"
          className={cn(GROUP_DESCRIPTION, sizes.helper)}
        >
          {description}
        </p>
      )}

      {errorText && (
        <p
          id={errorId}
          /* The error message under the description. */
          data-slot="fieldset-error"
          /* Described, not live: a live error can be read twice, so the app moves
             focus on submit. */
          className={cn(GROUP_ERROR, sizes.helper)}
        >
          {errorText}
        </p>
      )}

      <div
        /* The box that lays out the controls. */
        data-slot="fieldset-content"
        style={
          layout === "columns"
            ? {
                gridTemplateColumns: `repeat(${columns ? "auto-fill" : "auto-fit"}, minmax(min(${columnShare}, 100%), 1fr))`,
              }
            : undefined
        }
        className={cn(
          sizes.gap,
          layout === "stack" && "flex flex-col",
          layout === "row" && "flex flex-wrap items-end",
          layout === "columns" && "grid",
        )}
      >
        {children}
      </div>
    </fieldset>
  );
}
