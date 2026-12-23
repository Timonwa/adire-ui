"use client";

import { useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { IconButton } from "@/ui/base/icon-button";
import { Field } from "@/ui/components/field";
import { cn } from "@/lib/utils/cn";
import {
  FIELD_BUTTON_SIZES,
  FIELD_HEIGHT,
  FIELD_TEXT,
  type Size,
} from "@/lib/utils/scales";

export type PasswordInputSize = Size;

const END_SLOT = "absolute end-1.5 top-1/2 -translate-y-1/2";

/* Lucide `eye` and `eye-off`. */
const EYE_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const EYE_OFF_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
    <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
    <path d="m2 2 20 20" />
  </svg>
);

export interface PasswordInputBaseProps extends Omit<
  ComponentProps<"input">,
  "type" | "size" | "aria-label"
> {
  /** Muted helper line, wired via aria-describedby. */
  description?: ReactNode;
  /** Error message — sets aria-invalid and danger styling, and reads below the description. */
  error?: ReactNode;
  size?: PasswordInputSize;
  /** Being checked: the toggle shows a spinner and waits, and the field says it is busy. */
  loading?: boolean;
  /** Name of the reveal toggle; it reports its state through aria-pressed. */
  toggleLabel?: string;
}

/**
 * Requires either a visible `label` or an explicit `aria-label`: the type refuses a
 * field with no accessible name.
 */
export type PasswordInputProps = PasswordInputBaseProps &
  (
    | { label: ReactNode; "aria-label"?: string }
    | { label?: ReactNode; "aria-label": string }
  );

interface PasswordControlProps extends Omit<
  PasswordInputBaseProps,
  "description" | "error"
> {
  "aria-label"?: string;
}

/* The control on its own; Field wires the label and messages to it when there are any. */
function PasswordControl({
  size = "md",
  loading = false,
  toggleLabel = "Show password",
  disabled,
  className,
  ...props
}: PasswordControlProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <span className="relative block">
      <input
        data-slot="password-input"
        type={isRevealed ? "text" : "password"}
        disabled={disabled}
        aria-busy={loading || undefined}
        className={cn(
          "w-full pe-10",
          FIELD_HEIGHT[size],
          FIELD_TEXT[size],
          "aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus:shadow-focus-danger",
          className,
        )}
        {...props}
      />
      {/* The toggle stays while loading, with the spinner inside it: swapping it for a
          spinner would drop a focused toggle's focus to the page (2.4.3). */}
      <IconButton
        label={toggleLabel}
        aria-pressed={isRevealed}
        size={FIELD_BUTTON_SIZES[size]}
        variant="ghost"
        tone="neutral"
        loading={loading}
        disabled={disabled}
        onClick={() => setIsRevealed((revealed) => !revealed)}
        className={END_SLOT}
      >
        {isRevealed ? EYE_OFF_ICON : EYE_ICON}
      </IconButton>
    </span>
  );
}

/**
 * A password field with a reveal toggle. The toggle is a pressed/unpressed button with
 * one name, so a screen reader hears "Show password, pressed" rather than a label that
 * changes under it; the field itself stays a real password input for the browser's
 * managers and autofill. The toggle is a control, which is why it cannot live in
 * Input's decorative `end` slot.
 */
export function PasswordInput({
  label,
  description,
  error,
  required,
  size = "md",
  ...props
}: PasswordInputProps) {
  const control = (
    <PasswordControl size={size} required={required} {...props} />
  );
  /* Messages still need wiring when the field is named by aria-label alone. */
  if (!label && !description && !error) return control;
  return (
    <Field
      label={label}
      description={description}
      error={error}
      required={required}
      size={size}
    >
      {control}
    </Field>
  );
}
