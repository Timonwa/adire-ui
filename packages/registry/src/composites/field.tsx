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
import type { Size } from "@/lib/utils/scales";
import { FieldMessages, type FieldMessageSlots } from "@/ui/base/field-shared";
import { Label } from "@/ui/base/label";

const MESSAGE_SLOTS: FieldMessageSlots = {
  description: {
    /* The description under the control. */
    "data-slot": "field-description",
  },
  error: {
    /* The error message under the description. */
    "data-slot": "field-error",
  },
};

/** A value of `size`: the text size of the label and the lines under the control, from `xs` to `3xl`. */
export type FieldSize = Size;
/** The values of `orientation`: the label above the control, or beside it. */
export const FIELD_ORIENTATIONS = ["vertical", "horizontal"] as const;
/** A value of `orientation`: where the label sits. */
export type FieldOrientation = (typeof FIELD_ORIENTATIONS)[number];

/* Label and helper sizes come from Select's ladder, so a wired field lines up with
   a native one in the same form. */

/** Field's props, plus every `<div>` attribute, which lands on the wrapper. */
export interface FieldProps extends Omit<ComponentProps<"div">, "children"> {
  /** Reaches the wrapping `<div>`. To reach the control, put a `ref` on the control itself. */
  ref?: Ref<HTMLDivElement>;
  /** The visible label above the control or beside it, tied to it with `htmlFor`. Leave it out only when the control has a name of its own, such as an `aria-label`. */
  label?: ReactNode;
  /** A description under the control, such as a format or a rule. Screen readers read it with the control, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the control, and screen readers read it as part of the control's description. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Adds an asterisk to the label and sets `aria-required` on the control. Set `required` on the control too for the browser's own validation. */
  required?: boolean;
  /** Fades the label and sets `disabled` on the control, unless the control sets its own. */
  disabled?: boolean;
  /** A short note at the end of the label's row, such as "Optional" or a character count. Screen readers read it with the control, not as part of its name. It shows only with a `label`. */
  hint?: ReactNode;
  /** Where the label sits: above the control, or beside it in a column of its own. */
  orientation?: FieldOrientation;
  /** Sets the text size of the label and the lines under the control. It doesn't resize the control, so give the control the same size. */
  size?: FieldSize;
  /** One control, which has to pass the `id`, `disabled`, and `aria-*` props Field gives it to the element that takes focus. Field renders only the first element you pass. */
  children: ReactNode;
}

/**
 * Ties a label, a hint, a description, and an error to one control that has no props for
 * them, such as a control from another package or one you built. Input, Select, and Textarea
 * take these props themselves, so they don't need it.
 */
export function Field({
  label,
  description,
  error,
  required = false,
  disabled = false,
  hint,
  orientation = "vertical",
  size = "md",
  className,
  children,
  ...props
}: FieldProps) {
  const id = useId();
  const controlId = `${id}-control`;
  const hintId = `${id}-hint`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const isHorizontal = orientation === "horizontal";
  /* `error={true}` marks the control invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;

  /* The one control is cloned rather than wrapped: a label has to point at the
	   real control's id, and aria-describedby has to sit on the control itself —
	   neither survives being put on a div around it. Anything the caller set
	   explicitly wins, since they know their control better than this does; its
	   describedby is the exception, joined with the hint, description, and error. */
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
  /* Named first: the React Compiler can't yet compile a conditional whose test is `a && b`. */
  const showsHint = Boolean(label && hint);
  const describedBy = joinIds(
    only?.props["aria-describedby"],
    showsHint ? hintId : undefined,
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
    <FieldMessages
      size={size}
      description={description}
      descriptionId={descriptionId}
      error={errorText}
      errorId={errorId}
      slots={MESSAGE_SLOTS}
      /* A description may hold a list or paragraphs of its own. */
      as="div"
    />
  );

  return (
    <div
      /* The box around the label, the control, and the lines under it. It takes `className`, and has `data-invalid` with an error and `data-disabled` while off. */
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
      {label && (
        <div
          className={cn(
            "group-data-disabled/field:opacity-50",
            isHorizontal ? "pt-2" : "mb-1.5",
          )}
        >
          <Label
            htmlFor={only?.props.id ? only.props.id : controlId}
            size={size}
            required={required}
            hint={hint}
            hintId={hintId}
          >
            {label}
          </Label>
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
