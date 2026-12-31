import { Children, cloneElement, isValidElement, useId } from "react";
import type {
  ComponentProps,
  InputHTMLAttributes,
  ReactElement,
  ReactNode,
  Ref,
} from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import {
  FIELD_HELPER_CLASSES,
  FIELD_LABEL_CLASSES,
  type Size,
  FIELD_DESCRIPTION,
  FIELD_ERROR,
  LABEL_TEXT,
} from "@/lib/utils/scales";

/** A value of `size`: the text size of the label and the lines under the control, from `xs` to `3xl`. */
export type FieldSize = Size;
/** The values `orientation` takes: the label above the control, or beside it. */
export const FIELD_ORIENTATIONS = ["vertical", "horizontal"] as const;
/** A value of `orientation`: where the label sits. */
export type FieldOrientation = (typeof FIELD_ORIENTATIONS)[number];

/* Label and helper sizes come from Select's ladder, so a wired field lines up with
   a native one in the same form. */

/** Field's props, plus every `<div>` attribute, which lands on the wrapper. */
export interface FieldProps extends Omit<ComponentProps<"div">, "children"> {
  /** Reaches the wrapping `<div>`. To reach the control, put a `ref` on the control itself. */
  ref?: Ref<HTMLDivElement>;
  /** The visible label above the control, tied to it through `htmlFor`. Leave it out only when the control names itself with `aria-label`. */
  label?: ReactNode;
  /** A hint under the control, such as a format or a rule. Screen readers read it with the control, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the control, and screen readers read it with the control. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Adds an asterisk to the label and sets `aria-required` on the control. Set `required` on the control too for the browser's own validation. */
  required?: boolean;
  /** Turns the control off and dims the label, by setting `disabled` on the control unless it sets its own. */
  disabled?: boolean;
  /** A note beside the label of a field that isn't required, such as "Optional". It sits outside the `<label>`, so it never joins the control's name. */
  optionalLabel?: ReactNode;
  /**
   * Where the label sits: above the control, or beside it in a column of its own.
   * @default "vertical"
   */
  orientation?: FieldOrientation;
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
  disabled = false,
  optionalLabel,
  orientation = "vertical",
  size = "md",
  className,
  children,
  ...props
}: FieldProps) {
  const id = useId();
  const controlId = `${id}-control`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const isHorizontal = orientation === "horizontal";
  /* `error={true}` marks the control invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;

  /* The one control is cloned rather than wrapped: a label has to point at the
	   real control's id, and aria-describedby has to sit on the control itself —
	   neither survives being put on a div around it. Anything the caller set
	   explicitly wins, since they know their control better than this does; its
	   describedby is the exception, joined with the description and error. */
  const only = Children.toArray(children).find(isValidElement) as
    | ReactElement<
        Pick<
          InputHTMLAttributes<HTMLElement>,
          | "id"
          | "aria-describedby"
          | "aria-invalid"
          | "aria-required"
          | "disabled"
        >
      >
    | undefined;
  const describedBy = joinIds(
    only?.props["aria-describedby"],
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );
  const control = only
    ? cloneElement(only, {
        id: only.props.id ?? controlId,
        "aria-describedby": describedBy,
        "aria-invalid":
          only.props["aria-invalid"] ?? (error ? true : undefined),
        "aria-required": only.props["aria-required"] ?? (required || undefined),
        disabled: only.props.disabled ?? (disabled || undefined),
      })
    : children;

  const helpers = (
    <>
      {description && (
        /* A div, so a description may hold a list or paragraphs of its own. */
        <div
          id={descriptionId}
          /* The hint under the control. */
          data-slot="field-description"
          className={cn(FIELD_DESCRIPTION, FIELD_HELPER_CLASSES[size])}
        >
          {description}
        </div>
      )}
      {errorText && (
        /* Both, when both are given: the hint states the rule, and the reader
				   needs that rule most while fixing the error it broke. Described, not
				   live: a live error can be read twice, so the app moves focus on submit. */
        <p
          id={errorId}
          /* The error message under the hint. */
          data-slot="field-error"
          className={cn(FIELD_ERROR, FIELD_HELPER_CLASSES[size])}
        >
          {errorText}
        </p>
      )}
    </>
  );

  return (
    <div
      /* The wrapper around the label, the control and the lines under it. */
      data-slot="field"
      data-invalid={error ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "group/field",
        isHorizontal
          ? "grid grid-cols-[minmax(0,12rem)_minmax(0,1fr)] items-start gap-x-4"
          : "flex flex-col",
        className,
      )}
      {...props}
    >
      {(label || (optionalLabel && !required)) && (
        <div
          className={cn(
            "flex items-baseline justify-between gap-2",
            isHorizontal ? "pt-2" : "mb-1.5",
          )}
        >
          {label && (
            <label
              htmlFor={only?.props.id ? only.props.id : controlId}
              /* The visible label above the control. */
              data-slot="field-label"
              className={cn(
                `${LABEL_TEXT} group-data-disabled/field:opacity-60`,
                FIELD_LABEL_CLASSES[size],
              )}
            >
              {label}
              {required && (
                <span aria-hidden="true" className="text-danger">
                  {" *"}
                </span>
              )}
            </label>
          )}
          {optionalLabel && !required && (
            <span
              /* The note beside the label of a field that isn't required. */
              data-slot="field-optional"
              className={cn("text-muted", FIELD_HELPER_CLASSES[size])}
            >
              {optionalLabel}
            </span>
          )}
        </div>
      )}

      {isHorizontal ? (
        <div className="col-start-2 flex min-w-0 flex-col">
          {control}
          {helpers}
        </div>
      ) : (
        <>
          {control}
          {helpers}
        </>
      )}
    </div>
  );
}
