import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { Size } from "@/lib/utils/scales";
import { LABEL_TEXT, TEXT_DENSE_CLASSES } from "@/lib/utils/scales";

/** A value of `size`: the label's text size, from `xs` to `3xl`, the same steps the form fields take. */
export type LabelSize = Size;

/** Label's props: a `<label>`'s attributes, plus the size, the required marker, and the hint. */
export interface LabelProps extends ComponentProps<"label"> {
  /** The label's text size. Match it to the `size` of the control it names. */
  size?: LabelSize;
  /** Adds an asterisk, which screen readers skip. Set `required` on the control too, because that's what they announce. */
  required?: boolean;
  /** A short note at the end of the row, such as "Optional" or a character count. It sits outside the `<label>`, so it never joins the control's name. */
  hint?: ReactNode;
  /** The hint's `id`. Pass the same id to the control's `aria-describedby`, so screen readers read the hint as its description. */
  hintId?: string;
}

/**
 * A `<label>` for a control you lay out yourself, with an optional required marker and hint.
 * Input, Select, and the other fields take a `label` and a `hint` of their own and show them with this. Set `htmlFor` to the control's `id`.
 */
export function Label({
  size = "md",
  required = false,
  hint,
  hintId,
  htmlFor,
  id,
  className,
  children,
  ...props
}: LabelProps) {
  const controlLabelId = htmlFor ? `${htmlFor}-label` : undefined;
  /* The hint sits OUTSIDE the <label>: anything inside it joins the control's
	   accessible name, which would read "Display name Optional" — or change on
	   every keystroke for a character count. Reference hintId with
	   aria-describedby on the control instead. */
  return (
    <span
      /* The row holding the label and the hint. */
      data-slot="label-row"
      className={cn(
        "flex items-baseline justify-between gap-2",
        TEXT_DENSE_CLASSES[size],
      )}
    >
      <label
        /* The label itself, tied to its control by `htmlFor`. It takes `className`. */
        data-slot="label"
        /* Named after its control, so the list a Select or Combobox opens can take its name from here. */
        id={id ?? controlLabelId}
        htmlFor={htmlFor}
        className={cn(LABEL_TEXT, className)}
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
          /* The note at the end of the row, outside the `<label>`. */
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
