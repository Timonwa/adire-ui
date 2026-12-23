"use client";

import { useEffect, useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  ACCENT_TONES,
  TARGET_FLOOR,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

export type CheckboxTone = Tone;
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

export interface CheckboxBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "aria-label"
> {
  /** Muted helper line under the label, wired via aria-describedby. */
  description?: ReactNode;
  tone?: CheckboxTone;
  size?: CheckboxSize;
  /** Mixed state for "select all" parents — visual and announced, not submitted. */
  indeterminate?: boolean;
}

/**
 * Carries either a visible `label` or an explicit `aria-label` — the type
 * refuses a nameless control.
 */
export type CheckboxProps = CheckboxBaseProps &
  (
    | { label: ReactNode; "aria-label"?: string }
    | { label?: ReactNode; "aria-label": string }
  );

/** Native checkbox with label pairing — the engine stays the browser's. */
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
  const describedBy =
    [consumerDescribedBy, label && description ? descriptionId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

  const input = (
    <input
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
        ACCENT_TONES[tone],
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
