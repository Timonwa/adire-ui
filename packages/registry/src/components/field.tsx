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

export interface FieldProps extends Omit<ComponentProps<"div">, "children"> {
  /** Lands on the wrapper; a ref for the control goes on the control itself. */
  ref?: Ref<HTMLDivElement>;
  /** Leave it out only when the control names itself with `aria-label`. */
  label?: ReactNode;
  /** Muted line under the control, wired through aria-describedby. */
  description?: ReactNode;
  /** Reads below the description, and marks the control invalid. */
  error?: ReactNode;
  required?: boolean;
  /**
   * Sizes the label and the helper line. It does not resize the control: `size` on a
   * native input means character width, so setting it blindly on someone else's
   * component would break as often as it worked. Give the control the same size.
   */
  size?: FieldSize;
  /** Exactly one control. It is given the id, the describedby and the invalid flag. */
  children: ReactNode;
}

/**
 * Wires a label, a description and an error to a control that does not carry them
 * itself — our Select, a third-party editor, anything custom. It generates the ids, points
 * `aria-describedby` at whichever lines are showing, and sets `aria-invalid` when
 * there is an error.
 *
 * Input, Select and Textarea already own all of this, so they do not need it — pass
 * their own `label`, `description` and `error` props instead. Use this for the
 * controls that cannot, and `field-group` when several controls answer one question.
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
      data-slot="field"
      className={cn("flex flex-col", className)}
      {...props}
    >
      {label && (
        <label
          htmlFor={only?.props.id ? only.props.id : controlId}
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
