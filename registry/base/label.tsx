import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { Size } from "@/lib/utils/scales";

export type LabelSize = Size;

const SIZES: Record<LabelSize, string> = {
  xs: "text-xs",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
  xl: "text-base",
  "2xl": "text-lg",
  "3xl": "text-xl",
};

export interface LabelProps extends ComponentProps<"label"> {
  size?: LabelSize;
  /** Adds the danger * marker (visual only — set required on the control itself). */
  required?: boolean;
  /** Muted note at the reading end — "Optional", character counts, hints. */
  hint?: ReactNode;
  /** id for the hint, so the control can reference it with aria-describedby. */
  hintId?: string;
}

/**
 * Field caption for custom layouts — Input/Checkbox embed their own; use this
 * when composing fields by hand so captions stay identical. Always pair with
 * htmlFor, which ties it to that control.
 */
export function Label({
  size = "md",
  required = false,
  hint,
  hintId,
  className,
  children,
  ...props
}: LabelProps) {
  /* The hint sits OUTSIDE the <label>: anything inside it joins the control's
	   accessible name, which would read "Display name Optional" — or change on
	   every keystroke for a character count. Reference hintId with
	   aria-describedby on the control instead. */
  return (
    <span
      className={cn(
        "flex items-baseline justify-between gap-2",
        SIZES[size],
        className,
      )}
    >
      <label data-slot="label" className="font-medium text-text" {...props}>
        {children}
        {required && (
          <span aria-hidden="true" className="text-danger">
            {" "}
            *
          </span>
        )}
      </label>
      {hint && (
        <span
          data-slot="label-hint"
          id={hintId}
          className="font-normal text-subtle"
        >
          {hint}
        </span>
      )}
    </span>
  );
}
