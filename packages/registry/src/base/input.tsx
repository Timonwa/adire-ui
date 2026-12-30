"use client";

import { useId, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { useMergedRefs } from "@/lib/utils/refs";
import { useFormReset } from "@/lib/utils/state";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import {
  FIELD_HEIGHT_CLASSES,
  FIELD_TEXT_CLASSES,
  FIELD_VARIANT_CLASSES,
  type FieldVariant,
  type Size,
} from "@/lib/utils/scales";
import { Spinner } from "@/ui/base/spinner";

/** A value of `size`: the field's height, padding and text size, from `xs` to `3xl`. */
export type InputSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with a line along the bottom. */
export type InputVariant = FieldVariant;

/** The values of `loadingPlacement`: the side of the field the spinner shows on. */
export const INPUT_LOADING_PLACEMENTS = ["end", "start"] as const;
/** A value of `loadingPlacement`: `end`, in place of `end`, or `start`, in place of `start`. */
export type InputLoadingPlacement = (typeof INPUT_LOADING_PLACEMENTS)[number];

/* Field heights match the Button ladder, so input + button rows sit flush. */
const SIZES: Record<
  InputSize,
  { field: string; label: string; helper: string }
> = {
  xs: {
    field: `${FIELD_HEIGHT_CLASSES["xs"]} ${FIELD_TEXT_CLASSES["xs"]}`,
    label: "text-xs",
    helper: "text-2xs",
  },
  sm: {
    field: `${FIELD_HEIGHT_CLASSES["sm"]} ${FIELD_TEXT_CLASSES["sm"]}`,
    label: "text-xs",
    helper: "text-xs",
  },
  md: {
    field: `${FIELD_HEIGHT_CLASSES["md"]} ${FIELD_TEXT_CLASSES["md"]}`,
    label: "text-sm",
    helper: "text-xs",
  },
  lg: {
    field: `${FIELD_HEIGHT_CLASSES["lg"]} ${FIELD_TEXT_CLASSES["lg"]}`,
    label: "text-sm",
    helper: "text-sm",
  },
  xl: {
    field: `${FIELD_HEIGHT_CLASSES["xl"]} ${FIELD_TEXT_CLASSES["xl"]}`,
    label: "text-base",
    helper: "text-sm",
  },
  "2xl": {
    field: `${FIELD_HEIGHT_CLASSES["2xl"]} ${FIELD_TEXT_CLASSES["2xl"]}`,
    label: "text-lg",
    helper: "text-base",
  },
  "3xl": {
    field: `${FIELD_HEIGHT_CLASSES["3xl"]} ${FIELD_TEXT_CLASSES["3xl"]}`,
    label: "text-xl",
    helper: "text-lg",
  },
};

/** The props Input takes besides its name, plus every `<input>` attribute except `size`. */
export interface InputBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "aria-label"
> {
  /** A hint under the field, such as a format or a rule. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the input and turns the border to the danger color. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** An icon or a prefix such as `$`, inside the field at its start. A prefix's text is read with the field as part of its description. */
  start?: ReactNode;
  /** An icon or a suffix such as `.com`, inside the field at its end. A suffix's text is read with the field, as `start`'s is. */
  end?: ReactNode;
  /** Shows how many characters the field holds, against `maxLength` when you set it, under the field at its end. */
  showCount?: boolean;
  /** Sets the height, padding and text size together, matching Button's heights at the same step. */
  size?: InputSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and keeps a line along its bottom edge. */
  variant?: InputVariant;
  /** Shows a spinner inside the field while something it depends on loads, such as a check of the value. The field stays usable and sets `aria-busy`. */
  loading?: boolean;
  /**
   * The side of the field the spinner shows on, in place of the `start` or `end` content.
   * @default "end"
   */
  loadingPlacement?: InputLoadingPlacement;
  /** Classes for the field's outer box, which holds the label, the input and the hints. `className` styles the input itself. */
  wrapperClassName?: string;
}

/**
 * Input's props. Pass a visible `label` or an `aria-label`: the type refuses a field
 * with neither, so every field has an accessible name.
 */
export type InputProps = InputBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label, such as a search field with an icon. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label, such as a search field with an icon. */
        "aria-label": string;
      }
  );

/**
 * A native `<input>` with its label, description, error and character count wired to it.
 * The error look comes from `aria-invalid`, so a form library that sets only the attribute gets it too.
 */
export function Input({
  label,
  description,
  error,
  start,
  end,
  size = "md",
  variant = "outline",
  showCount = false,
  loading = false,
  loadingPlacement = "end",
  wrapperClassName,
  className,
  id,
  disabled,
  required,
  onChange,
  "aria-describedby": consumerDescribedBy,
  ref,
  ...props
}: InputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  /* `error={true}` marks the control invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const countId = `${inputId}-count`;
  const startId = `${inputId}-start`;
  const endId = `${inputId}-end`;
  const sizes = SIZES[size];
  const hasHelper = Boolean(errorText || description);
  /* The subtle gray is too light to read on the soft tint. */
  const hintColor = variant === "soft" ? "text-muted" : "text-subtle";
  const spinner = <Spinner className="size-[1em]" />;
  const startContent =
    loading && loadingPlacement === "start" ? spinner : start;
  const endContent = loading && loadingPlacement === "end" ? spinner : end;
  const [typedLength, setTypedLength] = useState(
    String(props.defaultValue ?? "").length,
  );
  /* A controlled value is counted as given, so a reset from outside moves the count. */
  const length =
    props.value !== undefined ? String(props.value).length : typedLength;

  useFormReset(inputRef, () =>
    setTypedLength(inputRef.current?.value.length ?? 0),
  );

  /* Named first: the React Compiler can't yet compile a conditional whose test is `a && b`. */
  const isAtLimit = Boolean(props.maxLength && length >= props.maxLength);

  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    /* A prefix or suffix ("$", ".com") is part of the value; an icon reads as nothing. */
    start ? startId : undefined,
    end ? endId : undefined,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
    showCount ? countId : undefined,
  );

  const field = (
    <span
      /* The box holding the input with its start and end content. */
      data-slot="input-control"
      className={cn(
        "relative block",
        !label && !hasHelper && !showCount && wrapperClassName,
      )}
    >
      {startContent && (
        <span
          /* The icon or prefix inside the field at its start. */
          data-slot="input-start"
          id={startId}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 start-3 flex items-center [&_svg]:size-[1.1em]",
            hintColor,
          )}
        >
          {startContent}
        </span>
      )}
      <input
        ref={mergedRef}
        /* The input itself. */
        data-slot="input"
        id={inputId}
        disabled={disabled}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-busy={loading || undefined}
        aria-describedby={describedBy}
        onChange={(event) => {
          if (showCount) setTypedLength(event.target.value.length);
          onChange?.(event);
        }}
        className={cn(
          "w-full",
          sizes.field,
          startContent && "ps-9",
          endContent && "pe-9",
          FIELD_VARIANT_CLASSES[variant],
          /* aria-invalid styling, not error-prop styling — form libraries that
					   only set the attribute get the same treatment. */
          "aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus:shadow-focus-danger",
          className,
        )}
        {...props}
      />
      {endContent && (
        <span
          /* The icon or suffix inside the field at its end. */
          data-slot="input-end"
          id={endId}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 end-3 flex items-center [&_svg]:size-[1.1em]",
            hintColor,
          )}
        >
          {endContent}
        </span>
      )}
    </span>
  );

  if (!label && !hasHelper && !showCount) return field;

  return (
    <span
      /* The field's outer box: its label, the input and its hints. It takes `wrapperClassName`. */
      data-slot="input-field"
      className={cn("block", disabled && "opacity-70", wrapperClassName)}
    >
      {label && (
        <label
          /* The visible label above the field. */
          data-slot="input-label"
          htmlFor={inputId}
          className={cn("mb-1.5 block font-medium text-text", sizes.label)}
        >
          {label}
          {required && (
            <span aria-hidden="true" className="text-danger">
              {" "}
              *
            </span>
          )}
        </label>
      )}
      {field}
      {(hasHelper || showCount) && (
        <span
          className={cn(
            "mt-1.5 flex items-baseline justify-between gap-3",
            sizes.helper,
          )}
        >
          <span className="flex flex-col gap-1">
            {description && (
              <span
                /* The hint under the field. */
                data-slot="input-description"
                id={descriptionId}
                className="text-muted"
              >
                {description}
              </span>
            )}
            {errorText && (
              /* Described, not live: a live error can be read twice, so the app moves focus on submit. */
              <span
                /* The error message under the hint. */
                data-slot="input-error"
                id={errorId}
                className="text-danger-text"
              >
                {errorText}
              </span>
            )}
          </span>
          {showCount && (
            <span
              /* The character count under the field at its end. */
              data-slot="input-count"
              id={countId}
              className={cn(
                "shrink-0 tabular-nums",
                isAtLimit ? "text-danger-text" : "text-subtle",
              )}
            >
              {props.maxLength ? `${length}/${props.maxLength}` : length}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
