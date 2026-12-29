"use client";

import { useEffect, useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  ACCENT_TONE_CLASSES,
  TARGET_FLOOR,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** A value of `tone`: the color of the box when it's ticked, such as `primary` or `danger`. */
export type CheckboxTone = Tone;
/** A value of `size`: the box and its text together, from `xs` to `3xl`. */
export type CheckboxSize = Size;

const SIZES: Record<
  CheckboxSize,
  { box: string; label: string; description: string }
> = {
  xs: { box: "size-3.5", label: "text-xs", description: "text-2xs" },
  sm: { box: "size-4", label: "text-sm", description: "text-xs" },
  md: { box: "size-4.5", label: "text-sm", description: "text-xs" },
  lg: { box: "size-5", label: "text-base", description: "text-sm" },
  xl: { box: "size-6", label: "text-lg", description: "text-base" },
  "2xl": { box: "size-7", label: "text-xl", description: "text-lg" },
  "3xl": { box: "size-8", label: "text-2xl", description: "text-xl" },
};

/** The props Checkbox takes besides its name, plus every `<input>` attribute except `size` and `type`. */
export interface CheckboxBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "aria-label"
> {
  /** A hint under the label. Screen readers read it with the checkbox, through `aria-describedby`. It shows only with a visible `label`. */
  description?: ReactNode;
  /** The color of the box when it's ticked, set through the CSS `accent-color`. */
  tone?: CheckboxTone;
  /** Sets the box and the text size together. */
  size?: CheckboxSize;
  /** Shows the mixed state, for a "Select all" box when only some of its items are ticked. Screen readers announce it, but it isn't submitted with the form. */
  indeterminate?: boolean;
}

/**
 * Checkbox's props. Pass a visible `label` or an `aria-label`: the type refuses a
 * checkbox with neither, so every checkbox has an accessible name.
 */
export type CheckboxProps = CheckboxBaseProps &
  (
    | {
        /** The visible label beside the box. Clicking it ticks the box. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The checkbox's accessible name when it has no visible label, such as a row's checkbox in a table. */
        "aria-label"?: string;
      }
    | {
        /** The visible label beside the box. Clicking it ticks the box. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The checkbox's accessible name when it has no visible label, such as a row's checkbox in a table. */
        "aria-label": string;
      }
  );

/** A native checkbox with its label and description wired to it, for one setting the reader turns on or off before submitting. */
export function Checkbox({
  label,
  description,
  tone = "primary",
  size = "md",
  indeterminate = false,
  className,
  id,
  disabled,
  required,
  "aria-describedby": consumerDescribedBy,
  ref,
  ...props
}: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);

  /* indeterminate is a DOM property, not an attribute — it can only be set here. */
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    label && description ? descriptionId : undefined,
  );

  const input = (
    <input
      /* The checkbox itself. */
      data-slot="checkbox"
      ref={mergedRef}
      type="checkbox"
      id={inputId}
      disabled={disabled}
      required={required}
      /* Only when the description actually renders — it lives in the label branch. */
      aria-describedby={describedBy}
      className={cn(
        /* Nudged to sit on the label's first line; bare, it centers in its hit area. */
        label && "mt-0.5",
        SIZES[size].box,
        ACCENT_TONE_CLASSES[tone],
        !label && className,
      )}
      {...props}
    />
  );

  /* Bare, the box alone is the target: a label around it grows the hit area to 24px
     (2.5.8) and hands its clicks to the box. aria-label still names the control. */
  if (!label)
    return <label className={cn("inline-flex", TARGET_FLOOR)}>{input}</label>;

  /* The label wraps ONLY the label text, so the accessible name stays clean —
	   the description reaches the control via aria-describedby, not the name. */
  return (
    <span
      className={cn(
        "flex items-start gap-2.5",
        disabled && "cursor-not-allowed opacity-70",
        className,
      )}
    >
      {input}
      <span className="min-w-0">
        <label
          /* The visible label beside the box. */
          data-slot="checkbox-label"
          htmlFor={inputId}
          className={cn(
            "block font-medium text-text",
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
            /* The hint under the label. */
            data-slot="checkbox-description"
            id={descriptionId}
            className={cn("block text-muted", SIZES[size].description)}
          >
            {description}
          </span>
        )}
      </span>
    </span>
  );
}
