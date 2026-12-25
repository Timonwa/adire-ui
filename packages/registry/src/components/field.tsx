"use client";

import { Children, cloneElement, isValidElement, useId } from "react";
import type {
  ComponentProps,
  InputHTMLAttributes,
  ReactElement,
  ReactNode,
  Ref,
} from "react";
import { cn } from "@/lib/utils/cn";
import type { Size } from "@/lib/utils/scales";

/** A value of `size`: the text size of the label and the lines under the control, from `xs` to `3xl`. */
export type FieldSize = Size;

/* Label and helper sizes come from Select's ladder, so a wired field lines up with
   a native one in the same form. */
const SIZES: Record<FieldSize, { label: string; helper: string }> = {
  xs: { label: "text-xs", helper: "text-2xs" },
  sm: { label: "text-xs", helper: "text-xs" },
  md: { label: "text-sm", helper: "text-xs" },
  lg: { label: "text-sm", helper: "text-sm" },
  xl: { label: "text-base", helper: "text-sm" },
  "2xl": { label: "text-lg", helper: "text-base" },
  "3xl": { label: "text-xl", helper: "text-lg" },
};

/** Field's props, plus every `<div>` attribute, which lands on the wrapper. */
export interface FieldProps extends Omit<ComponentProps<"div">, "children"> {
  /** Reaches the wrapping `<div>`. To reach the control, put a `ref` on the control itself. */
  ref?: Ref<HTMLDivElement>;
  /** The visible label above the control, tied to it through `htmlFor`. Leave it out only when the control names itself with `aria-label`. */
  label?: ReactNode;
  /** A hint under the control, such as a format or a rule. Screen readers read it with the control, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the control, and screen readers read it with the control. */
  error?: ReactNode;
  /** Adds an asterisk to the label and sets `aria-required` on the control. Set `required` on the control too for the browser's own validation. */
  required?: boolean;
  /**
   * Sizes the label and the helper line. It does not resize the control: `size` on a
   * native input means character width, so setting it blindly on someone else's
   * component would break as often as it worked. Give the control the same size.
   */
  size?: FieldSize;
  /** Exactly one control element. Field gives it an `id`, `aria-describedby`, `aria-invalid` and `aria-required`, and renders only the first element you pass. */
  children: ReactNode;
}

/**
 * Ties a label, a description and an error to one control that has no props for them,
 * such as a control from another package or one you built. Input, Select and Textarea
 * take `label`, `description` and `error` themselves, so they don't need it.
 */
export function Field({
  label,
  description,
  error,
  required = false,
  size = "md",
  className,
  children,
  ...props
}: FieldProps) {
  const id = useId();
  const controlId = `${id}-control`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const sizes = SIZES[size];

  /* The one control is cloned rather than wrapped: a label has to point at the
	   real control's id, and aria-describedby has to sit on the control itself —
	   neither survives being put on a div around it. Anything the caller set
	   explicitly wins, since they know their control better than this does; its
	   describedby is the exception, joined with the description and error. */
  const only = Children.toArray(children).find(isValidElement) as
    | ReactElement<
        Pick<
          InputHTMLAttributes<HTMLElement>,
          "id" | "aria-describedby" | "aria-invalid" | "aria-required"
        >
      >
    | undefined;
  /* Two steps: the React Compiler can't yet compile conditionals inside an `||`. */
  const describedByIds = [
    only?.props["aria-describedby"],
    description ? descriptionId : undefined,
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  const describedBy = describedByIds || undefined;
  const control = only
    ? cloneElement(only, {
        id: only.props.id ?? controlId,
        "aria-describedby": describedBy,
        "aria-invalid":
          only.props["aria-invalid"] ?? (error ? true : undefined),
        "aria-required": only.props["aria-required"] ?? (required || undefined),
      })
    : children;

  return (
    <div
      /* The wrapper around the label, the control and the lines under it. */
      data-slot="field"
      className={cn("flex flex-col", className)}
      {...props}
    >
      {label && (
        <label
          htmlFor={only?.props.id ? only.props.id : controlId}
          /* The visible label above the control. */
          data-slot="field-label"
          className={cn("mb-1.5 font-medium text-text", sizes.label)}
        >
          {label}
          {required && (
            <span aria-hidden="true" className="text-danger">
              {" *"}
            </span>
          )}
        </label>
      )}

      {control}

      {description && (
        /* A div, so a description may hold a list or paragraphs of its own. */
        <div
          id={descriptionId}
          /* The hint under the control. */
          data-slot="field-description"
          className={cn("mt-1.5 text-muted", sizes.helper)}
        >
          {description}
        </div>
      )}
      {error && (
        /* Both, when both are given: the hint states the rule, and the reader
				   needs that rule most while fixing the error it broke. */
        <p
          id={errorId}
          /* The error message under the hint. */
          data-slot="field-error"
          role="alert"
          className={cn("mt-1.5 text-danger-text", sizes.helper)}
        >
          {error}
        </p>
      )}
    </div>
  );
}
