"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { useFormReset } from "@/lib/utils/state";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  FIELD_VARIANT_CLASSES,
  type FieldVariant,
  type Size,
} from "@/lib/utils/scales";

/** A value of `size`: the field's padding and text size, from `xs` to `3xl`. */
export type TextareaSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with a line along the bottom. */
export type TextareaVariant = FieldVariant;

/* Padding and text scale like Input; height comes from rows or auto-grow. */
const SIZES: Record<
  TextareaSize,
  { field: string; label: string; helper: string }
> = {
  xs: {
    field: "px-2.5 py-1.5 text-xs",
    label: "text-xs",
    helper: "text-2xs",
  },
  sm: { field: "px-3 py-1.5 text-sm", label: "text-xs", helper: "text-xs" },
  md: {
    field: "px-3.5 py-2 text-control",
    label: "text-sm",
    helper: "text-xs",
  },
  lg: { field: "px-4 py-2.5 text-base", label: "text-sm", helper: "text-sm" },
  xl: { field: "px-4 py-3 text-base", label: "text-base", helper: "text-sm" },
  "2xl": {
    field: "px-5 py-3.5 text-lg",
    label: "text-lg",
    helper: "text-base",
  },
  "3xl": { field: "px-6 py-4 text-xl", label: "text-xl", helper: "text-lg" },
};

/** The values of `resize`: which way the reader can drag the field's corner to resize it. */
export const TEXTAREA_RESIZES = [
  "vertical",
  "none",
  "horizontal",
  "both",
] as const;
/** A value of `resize`: `vertical`, `none`, `horizontal` or `both`. */
export type TextareaResize = (typeof TEXTAREA_RESIZES)[number];

const RESIZE_CLASSES: Record<TextareaResize, string> = {
  vertical: "resize-y",
  none: "resize-none",
  horizontal: "resize-x",
  both: "resize",
};

/** The props Textarea takes besides its name, plus every `<textarea>` attribute. */
export interface TextareaBaseProps extends Omit<
  ComponentProps<"textarea">,
  "aria-label"
> {
  /** A hint under the field, such as a format or a rule. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the textarea and turns the border to the danger color. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Sets the padding and text size together. The height comes from `rows`, or from the content with `autoGrow`. */
  size?: TextareaSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and keeps a line along its bottom edge. */
  variant?: TextareaVariant;
  /** Grows the field with its content instead of scrolling, and turns off the resize handle. */
  autoGrow?: boolean;
  /** The most rows `autoGrow` grows to, after which the field scrolls. With no value, it keeps growing. */
  maxRows?: number;
  /** Shows how many characters the field holds, against `maxLength` when you set it, under the field at its end. */
  showCount?: boolean;
  /**
   * Which way the reader can drag the field's corner to resize it. `autoGrow` turns the handle off.
   * @default "vertical"
   */
  resize?: TextareaResize;
  /** Classes for the field's outer box, which holds the label, the textarea and the hints. `className` styles the textarea itself. */
  wrapperClassName?: string;
}

/**
 * Textarea's props. Pass a visible `label` or an `aria-label`: the type refuses a field
 * with neither, so every field has an accessible name.
 */
export type TextareaProps = TextareaBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label": string;
      }
  );

/**
 * A native `<textarea>` for text over more than one line, with its label, description,
 * error and character count wired to it. It can grow with its content.
 */
export function Textarea({
  label,
  description,
  error,
  size = "md",
  variant = "outline",
  autoGrow = false,
  maxRows,
  showCount = false,
  resize: resizeDirection = "vertical",
  wrapperClassName,
  className,
  id,
  disabled,
  required,
  rows = 3,
  maxLength,
  value,
  defaultValue,
  onChange,
  "aria-describedby": consumerDescribedBy,
  ref: callerRef,
  ...props
}: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const descriptionId = `${fieldId}-description`;
  const errorId = `${fieldId}-error`;
  /* `error={true}` marks the control invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const countId = `${fieldId}-count`;
  const sizes = SIZES[size];
  const hasHelper = Boolean(errorText || description);
  const ref = useRef<HTMLTextAreaElement>(null);
  const mergedRef = useMergedRefs(ref, callerRef);
  const [typedLength, setLength] = useState(
    String(value ?? defaultValue ?? "").length,
  );
  /* Controlled, the count follows `value`: the app may change it without a keystroke. */
  const length = value === undefined ? typedLength : String(value).length;

  const resize = () => {
    const element = ref.current;
    if (!element || !autoGrow) return;
    element.style.height = "auto";
    const lineHeight =
      Number.parseFloat(getComputedStyle(element).lineHeight) || 20;
    const max = maxRows
      ? maxRows * lineHeight + element.offsetHeight - element.clientHeight
      : Infinity;
    element.style.height = `${Math.min(element.scrollHeight, max)}px`;
    element.style.overflowY = element.scrollHeight > max ? "auto" : "hidden";
  };
  const resizeOnChange = useEffectEvent(resize);

  /* Resize on mount and whenever a controlled value changes from outside. */
  useEffect(() => resizeOnChange(), [value, autoGrow, maxRows]);

  useFormReset(ref, () => {
    setLength(ref.current?.value.length ?? 0);
    resize();
  });

  /* Named first: the React Compiler can't yet compile a conditional whose test is `a && b`. */
  const isAtLimit = Boolean(maxLength && length >= maxLength);

  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
    showCount ? countId : undefined,
  );

  return (
    <span
      /* The field's outer box: its label, the textarea and its hints. It takes `wrapperClassName`. */
      data-slot="textarea-field"
      className={cn("block", disabled && "opacity-70", wrapperClassName)}
    >
      {label && (
        <label
          /* The visible label above the field. */
          data-slot="textarea-label"
          htmlFor={fieldId}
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
      <textarea
        /* The textarea itself. */
        data-slot="textarea"
        ref={mergedRef}
        id={fieldId}
        rows={rows}
        maxLength={maxLength}
        disabled={disabled}
        required={required}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => {
          setLength(event.target.value.length);
          resize();
          onChange?.(event);
        }}
        className={cn(
          "block w-full",
          sizes.field,
          autoGrow ? "resize-none" : RESIZE_CLASSES[resizeDirection],
          FIELD_VARIANT_CLASSES[variant],
          "aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus:shadow-focus-danger",
          className,
        )}
        {...props}
      />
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
                data-slot="textarea-description"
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
                data-slot="textarea-error"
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
              data-slot="textarea-count"
              id={countId}
              className={cn(
                "shrink-0 tabular-nums",
                isAtLimit ? "text-danger-text" : "text-subtle",
              )}
            >
              {maxLength ? `${length}/${maxLength}` : length}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
