import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { Size } from "@/lib/utils/scales";

/** A value of `size`: the caption's text size, from `xs` to `3xl`, the same steps the form fields take. */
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

/** Label's props: a `<label>`'s attributes, plus the size, the required marker and the hint. */
export interface LabelProps extends ComponentProps<"label"> {
  /** The caption's text size. Match it to the `size` of the control it names. */
  size?: LabelSize;
  /** Adds an asterisk that screen readers skip. Set `required` on the control too, which is what they announce. */
  required?: boolean;
  /** A short note at the end of the row, such as "Optional" or a character count. It sits outside the `<label>`, so it never joins the control's name. */
  hint?: ReactNode;
  /** The hint's `id`. Pass the same id to the control's `aria-describedby`, so screen readers read the hint as its description. */
  hintId?: string;
}

/**
 * A caption for a control you lay out yourself, with an optional required marker and hint.
 * Input, Checkbox and the other fields render their own. Set `htmlFor` to the control's `id`.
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
      /* The row holding the caption and the hint. */
      data-slot="label-row"
      className={cn("flex items-baseline justify-between gap-2", SIZES[size])}
    >
      <label
        /* The caption, tied to its control by `htmlFor`. It takes `className`. */
        data-slot="label"
        className={cn("font-medium text-text", className)}
        {...props}
      >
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
          /* The note at the end of the row, outside the caption. */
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
