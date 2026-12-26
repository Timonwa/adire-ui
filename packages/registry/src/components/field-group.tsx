"use client";

import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { cn } from "@/lib/utils/cn";
import type { Size } from "@/lib/utils/scales";

/** A value of `size`: the legend's and the helper lines' text size and the gap between controls, from `xs` to `3xl`. */
export type FieldGroupSize = Size;
/** A value of `layout`: how the controls inside the group are arranged. */
export type FieldGroupLayout = "stack" | "row" | "columns";

const SIZES: Record<
  FieldGroupSize,
  { legend: string; helper: string; gap: string }
> = {
  xs: { legend: "text-xs", helper: "text-2xs", gap: "gap-2" },
  sm: { legend: "text-sm", helper: "text-xs", gap: "gap-2.5" },
  md: { legend: "text-sm", helper: "text-xs", gap: "gap-3" },
  lg: { legend: "text-base", helper: "text-sm", gap: "gap-3.5" },
  xl: { legend: "text-base", helper: "text-sm", gap: "gap-4" },
  "2xl": { legend: "text-lg", helper: "text-base", gap: "gap-5" },
  "3xl": { legend: "text-xl", helper: "text-lg", gap: "gap-6" },
};

/** FieldGroup's props, plus every `<fieldset>` attribute, such as `disabled`. */
export interface FieldGroupProps extends Omit<
  ComponentProps<"fieldset">,
  "children"
> {
  /** The group's name, rendered as its `<legend>`: the question its controls answer together, such as "Delivery address". */
  legend: ReactNode;
  /** A hint under the legend for the whole group. Screen readers read it with the group's name, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message for the whole group, under the hint. It sets `aria-invalid` on the `<fieldset>`. */
  error?: ReactNode;
  /** Sets the text size of the legend and the lines under it, and the gap between controls. Each control keeps its own `size`. */
  size?: FieldGroupSize;
  /**
   * How the controls are arranged: `stack` runs down, `row` wraps along a line, and
   * `columns` fills a grid that drops columns as the space narrows, for short fields
   * such as address lines.
   */
  layout?: FieldGroupLayout;
  /** The narrowest a column gets in the `columns` layout before the grid drops a column, as a CSS length. */
  minColumnWidth?: string;
  /** The controls that answer the group's question, each with its own label. */
  children: ReactNode;
}

/**
 * A `<fieldset>` and `<legend>` around controls that answer one question together,
 * such as the lines of an address or a set of radios. A screen reader announces the
 * legend with each control inside it. For one control, use Field.
 */
export function FieldGroup({
  legend,
  description,
  error,
  size = "md",
  layout = "stack",
  minColumnWidth = "12rem",
  className,
  children,
  "aria-describedby": consumerDescribedBy,
  ...props
}: FieldGroupProps) {
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const sizes = SIZES[size];

  /* The caller's ids first, then both lines, never one instead of the other: the
	   description carries the rule the group answers to, and an error appears exactly
	   when a reader needs that rule in front of them. */
  /* Two steps: the React Compiler can't yet compile conditionals inside an `||`. */
  const describedByIds = [
    consumerDescribedBy,
    description ? descriptionId : undefined,
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  const describedBy = describedByIds || undefined;

  return (
    <fieldset
      /* The `<fieldset>` around the whole group. */
      data-slot="field-group"
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      /* min-w-0 defeats the browser's own `min-inline-size: min-content` on a
			   fieldset, which otherwise stops its contents ever scrolling or shrinking. */
      className={cn("min-w-0 border-0 p-0", className)}
      {...props}
    >
      <legend
        /* The `<legend>` that names the group. */
        data-slot="field-group-label"
        className={cn("mb-1.5 p-0 font-semibold text-text", sizes.legend)}
      >
        {legend}
      </legend>

      {description && (
        <p
          id={descriptionId}
          /* The hint under the legend. */
          data-slot="field-group-description"
          className={cn("mb-2 text-muted", sizes.helper)}
        >
          {description}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          /* The error message under the hint. */
          data-slot="field-group-error"
          /* An error arriving after submit announces itself; the description above
					   stays where it is. */
          role="alert"
          className={cn("mb-2 text-danger-text", sizes.helper)}
        >
          {error}
        </p>
      )}

      <div
        /* The box that lays out the controls. */
        data-slot="field-group-content"
        style={
          layout === "columns"
            ? {
                gridTemplateColumns: `repeat(auto-fit, minmax(min(${minColumnWidth}, 100%), 1fr))`,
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
