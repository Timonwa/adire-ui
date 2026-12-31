"use client";

import type { ComponentProps, ReactNode } from "react";
import { IconButton } from "@/ui/base/icon-button";
import { Field } from "@/ui/composites/field";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";
import {
  FIELD_BUTTON_ROOM_CLASSES,
  FIELD_BUTTON_SIZE_FOR,
  FIELD_HEIGHT_CLASSES,
  FIELD_TEXT_CLASSES,
  FIELD_VARIANT_CLASSES,
  type FieldVariant,
  type Size,
  FIELD_INVALID,
} from "@/lib/utils/scales";

/** A value of `size`: the field's height, padding and text size, from `xs` to `3xl`. */
export type PasswordInputSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type PasswordInputVariant = FieldVariant;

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

/** The props PasswordInput takes besides its name, plus every `<input>` attribute except `type` and `size`. */
export interface PasswordInputBaseProps extends Omit<
  ComponentProps<"input">,
  "type" | "size" | "aria-label"
> {
  /** A hint under the field, such as the password rules. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the input and turns the border to the danger color. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Sets the field's height, padding and text size, and the toggle's size with them. */
  size?: PasswordInputSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot. */
  variant?: PasswordInputVariant;
  /**
   * Marks the password as being checked: the input sets `aria-busy`, and the toggle shows
   * a spinner and ignores presses while staying focusable.
   * @default false
   */
  loading?: boolean;
  /**
   * The reveal toggle's accessible name. It stays the same when pressed, because the
   * toggle reports its state through `aria-pressed`.
   * @default "Show password"
   */
  toggleLabel?: string;
  /** Whether the password shows as text. Set it with `onVisibleChange` to control it, such as to hide it again after a sign-in fails. */
  visible?: boolean;
  /**
   * Whether the password starts out shown, when you don't control `visible`.
   * @default false
   */
  defaultVisible?: boolean;
  /** Called with whether the password shows after the toggle is pressed. */
  onVisibleChange?: (visible: boolean) => void;
}

/**
 * PasswordInput's props. Pass a visible `label` or an `aria-label`: the type refuses a
 * field with neither, so every field has an accessible name.
 */
export type PasswordInputProps = PasswordInputBaseProps &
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

interface PasswordControlProps extends Omit<
  PasswordInputBaseProps,
  "description" | "error"
> {
  "aria-label"?: string;
}

/* The control on its own; Field wires the label and messages to it when there are any. */
function PasswordControl({
  size = "md",
  variant = "outline",
  loading = false,
  toggleLabel = "Show password",
  visible,
  defaultVisible = false,
  onVisibleChange,
  disabled,
  className,
  ...props
}: PasswordControlProps) {
  const [isRevealed, setIsRevealed] = useControllableState(visible, {
    defaultValue: defaultVisible,
    onValueChange: onVisibleChange,
  });

  return (
    <span className="relative block">
      <input
        /* The password input itself. */
        data-slot="password-input"
        type={isRevealed ? "text" : "password"}
        disabled={disabled}
        aria-busy={loading || undefined}
        className={cn(
          "w-full",
          FIELD_HEIGHT_CLASSES[size],
          FIELD_TEXT_CLASSES[size],
          /* After the size's own padding, which would win over it. */
          FIELD_BUTTON_ROOM_CLASSES[size],
          FIELD_VARIANT_CLASSES[variant],
          FIELD_INVALID,
          className,
        )}
        {...props}
      />
      {/* The toggle stays while loading, with the spinner inside it: swapping it for a
          spinner would drop a focused toggle's focus to the page (2.4.3). */}
      <IconButton
        label={toggleLabel}
        aria-pressed={isRevealed}
        size={FIELD_BUTTON_SIZE_FOR[size]}
        variant="ghost"
        tone="neutral"
        loading={loading}
        disabled={disabled}
        onClick={() => setIsRevealed(!isRevealed)}
        className={END_SLOT}
      >
        {isRevealed ? EYE_OFF_ICON : EYE_ICON}
      </IconButton>
    </span>
  );
}

/**
 * A native password input with a toggle button that shows or hides what was typed.
 * The toggle keeps one name and reports its state through `aria-pressed`, and the
 * input stays `type="password"` until pressed, so password managers and autofill work.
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
