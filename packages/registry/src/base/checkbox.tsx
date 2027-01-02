"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { useFormReset } from "@/lib/utils/state";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  ACCENT_TONE_CLASSES,
  TARGET_FLOOR,
  type BrandTone,
  type Size,
  CHOICE_BOX_CLASSES,
  CHOICE_INVALID,
  CHOICE_LABEL_CLASSES,
  LABEL_TEXT,
  TEXT_SMALL_CLASSES,
  CHOICE_DISABLED,
} from "@/lib/utils/scales";

/** A value of `tone`: the color of the box when it's ticked, `primary`, `secondary`, or `neutral`. */
export type CheckboxTone = BrandTone;
/** A value of `size`: the box and its text together, from `xs` to `3xl`. */
export type CheckboxSize = Size;

/** The values of `labelPlacement`: the side of the box the label sits on. */
export const CHECKBOX_LABEL_PLACEMENTS = ["end", "start"] as const;
/** A value of `labelPlacement`: `end`, the label after the box, or `start`, before it. */
export type CheckboxLabelPlacement = (typeof CHECKBOX_LABEL_PLACEMENTS)[number];

const SIZES: Record<
  CheckboxSize,
  { box: string; label: string; description: string }
> = {
  xs: {
    box: CHOICE_BOX_CLASSES.xs,
    label: CHOICE_LABEL_CLASSES.xs,
    description: TEXT_SMALL_CLASSES.xs,
  },
  sm: {
    box: CHOICE_BOX_CLASSES.sm,
    label: CHOICE_LABEL_CLASSES.sm,
    description: TEXT_SMALL_CLASSES.sm,
  },
  md: {
    box: CHOICE_BOX_CLASSES.md,
    label: CHOICE_LABEL_CLASSES.md,
    description: TEXT_SMALL_CLASSES.md,
  },
  lg: {
    box: CHOICE_BOX_CLASSES.lg,
    label: CHOICE_LABEL_CLASSES.lg,
    description: TEXT_SMALL_CLASSES.lg,
  },
  xl: {
    box: CHOICE_BOX_CLASSES.xl,
    label: CHOICE_LABEL_CLASSES.xl,
    description: TEXT_SMALL_CLASSES.xl,
  },
  "2xl": {
    box: CHOICE_BOX_CLASSES["2xl"],
    label: CHOICE_LABEL_CLASSES["2xl"],
    description: TEXT_SMALL_CLASSES["2xl"],
  },
  "3xl": {
    box: CHOICE_BOX_CLASSES["3xl"],
    label: CHOICE_LABEL_CLASSES["3xl"],
    description: TEXT_SMALL_CLASSES["3xl"],
  },
};

/** The props Checkbox takes besides its name, plus every `<input>` attribute except `size` and `type`. */
export interface CheckboxBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "aria-label"
> {
  /** A description under the label. Screen readers read it with the checkbox, through `aria-describedby`. It shows only with a visible `label`. */
  description?: ReactNode;
  /** The color of the box when it's ticked, set through the CSS `accent-color`. */
  tone?: CheckboxTone;
  /** Sets the box and the text size together. */
  size?: CheckboxSize;
  /** Shows the mixed state, for a "Select all" box when only some of its items are ticked. Screen readers announce it, but it isn't submitted with the form. */
  indeterminate?: boolean;
  /** An error message under the description. It marks the checkbox invalid and reaches screen readers through `aria-describedby`. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** The side of the box the label sits on. `start` puts the label first, as in a settings row. */
  labelPlacement?: CheckboxLabelPlacement;
  /**
   * Keeps the checkbox focusable and readable but stops the reader changing it, with
   * `aria-readonly`. A native checkbox ignores `readOnly`, so Checkbox blocks the change itself.
   */
  readOnly?: boolean;
  /** The value a form submits under `name` while the box is clear. Without it, a clear box submits nothing. */
  uncheckedValue?: string;
}

/**
 * Checkbox's props. Pass a visible `label`, an `aria-label`, or an `id` your own Label points at: the type
 * refuses a checkbox with none of them, so every checkbox has an accessible name.
 */
export type CheckboxProps = CheckboxBaseProps &
  (
    | {
        /** The visible label beside the box. Clicking it ticks or clears the box. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The checkbox's accessible name when it has no visible label, such as a row's checkbox in a table. */
        "aria-label"?: string;
      }
    | {
        /** The visible label beside the box. Clicking it ticks or clears the box. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The checkbox's accessible name when it has no visible label, such as a row's checkbox in a table. */
        "aria-label": string;
      }
    | {
        /** The visible label beside the box. Clicking it ticks or clears the box. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The checkbox's accessible name when it has no visible label, such as a row's checkbox in a table. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
      }
  );

/** A native checkbox tied to its label, description, and error, for a yes or no the reader sends with a form, such as accepting terms. */
export function Checkbox({
  label,
  description,
  error,
  tone = "primary",
  size = "md",
  indeterminate = false,
  labelPlacement = "end",
  readOnly = false,
  uncheckedValue,
  className,
  id,
  name,
  checked,
  defaultChecked,
  disabled,
  required,
  onChange,
  onClick,
  "aria-describedby": consumerDescribedBy,
  "aria-invalid": consumerInvalid,
  ref,
  ...props
}: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  /* `error={true}` marks the control invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  /* Tracked only to know when the clear box's hidden value should submit. */
  const [ownChecked, setOwnChecked] = useState(Boolean(defaultChecked));
  const isChecked = checked ?? ownChecked;

  /* indeterminate is a DOM property, not an attribute — it can only be set here. */
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  /* A form reset puts the box back to how it first rendered: the hidden value follows it,
     and a box your app controls goes on showing `checked`. */
  useFormReset(inputRef, () => {
    const input = inputRef.current;
    if (!input) return;
    if (checked === undefined) setOwnChecked(input.checked);
    else input.checked = checked;
  });

  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    label && description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  const input = (
    <input
      /* The native checkbox inside, which takes `ref` and every `<input>` prop. */
      data-slot="checkbox-input"
      ref={mergedRef}
      type="checkbox"
      id={inputId}
      name={name}
      checked={checked}
      defaultChecked={defaultChecked}
      disabled={disabled}
      required={required}
      aria-readonly={readOnly || undefined}
      aria-invalid={consumerInvalid ?? (error ? true : undefined)}
      /* Only when the description actually renders — it lives in the label branch. */
      aria-describedby={describedBy}
      onClick={(event) => {
        /* A prevented click leaves the box as it was, for the mouse, the label and Space. */
        if (readOnly) event.preventDefault();
        onClick?.(event);
      }}
      onChange={(event) => {
        /* React reports a change from the click even when it's prevented. */
        if (readOnly) return;
        setOwnChecked(event.target.checked);
        onChange?.(event);
      }}
      className={cn(
        /* Nudged to sit on the label's first line; bare, it centers in its hit area. */
        label && "mt-0.5",
        SIZES[size].box,
        ACCENT_TONE_CLASSES[tone],
        /* accent-color can't draw an error, so the box gets a danger outline. */
        CHOICE_INVALID,
      )}
      {...props}
    />
  );
  /* Disabled with the box, as a clear checkbox submits nothing of its own. */
  const fallback = uncheckedValue !== undefined && name && !isChecked && (
    <input
      type="hidden"
      name={name}
      value={uncheckedValue}
      disabled={disabled}
    />
  );

  /* Bare, the box alone is the target: a label around it grows the hit area to 24px
     (2.5.8) and hands its clicks to the box. aria-label still names the control. */
  if (!label)
    return (
      <label
        /* The checkbox with its label, description, and error, or the checkbox alone. It takes `className`. */
        data-slot="checkbox"
        className={cn("inline-flex", TARGET_FLOOR, className)}
      >
        {input}
        {fallback}
      </label>
    );

  /* The label wraps ONLY the label text, so the accessible name stays clean —
	   the description reaches the control via aria-describedby, not the name. */
  return (
    <span
      /* The checkbox with its label, description, and error. It takes `className`. */
      data-slot="checkbox"
      className={cn(
        "flex items-start gap-2.5",
        /* Visual order only; one focusable inside, so the DOM order can stay box-first. */
        labelPlacement === "start" && "flex-row-reverse justify-end",
        disabled && CHOICE_DISABLED,
        className,
      )}
    >
      {fallback}
      {input}
      <span className="min-w-0">
        <label
          /* The visible label beside the box. */
          data-slot="checkbox-label"
          htmlFor={inputId}
          className={cn(
            `${LABEL_TEXT} block`,
            !disabled && "cursor-pointer",
            SIZES[size].label,
          )}
        >
          {label}
          {/* Visual echo only; `required` on the input is what gets announced. */}
          {required && (
            <span aria-hidden="true" className="text-danger">
              {" "}
              *
            </span>
          )}
        </label>
        {description && (
          <span
            /* The description under the label. */
            data-slot="checkbox-description"
            id={descriptionId}
            className={cn("block text-muted", SIZES[size].description)}
          >
            {description}
          </span>
        )}
        {errorText && (
          <span
            /* The error message under the description. */
            data-slot="checkbox-error"
            id={errorId}
            className={cn("block text-danger-text", SIZES[size].description)}
          >
            {errorText}
          </span>
        )}
      </span>
    </span>
  );
}
