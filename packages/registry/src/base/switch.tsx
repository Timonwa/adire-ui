"use client";

import { useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import { useCheckedAfterReset } from "@/lib/utils/state";
import {
  CHOICE_INVALID_PEER,
  FOCUS_RING_PEER,
  TARGET_FLOOR,
  type Size,
  type Tone,
  CHOICE_LABEL_CLASSES,
  LABEL_TEXT,
  TEXT_SMALL_CLASSES,
  THUMB,
  FORCED_COLORS_CONTROL_EDGE,
} from "@/lib/utils/scales";

/** The values of `tone`: the color the track fills with when the switch is on. `success` suits a setting whose "on" means good, such as a service that's running. */
export const SWITCH_TONES = [
  "primary",
  "secondary",
  "neutral",
  "success",
] as const satisfies readonly Tone[];
/** A value of `tone`: the color the track fills with when the switch is on. */
export type SwitchTone = (typeof SWITCH_TONES)[number];
/** A value of `size`: the track, thumb, label, and description sizes together, from `xs` to `3xl`. */
export type SwitchSize = Size;

/* Local: these are peer-checked: variants, painting the track only when the input
   behind them is on. A plain fill cannot express that. */
const TONES: Record<SwitchTone, string> = {
  primary: "peer-checked:bg-accent",
  secondary: "peer-checked:bg-secondary",
  neutral: "peer-checked:bg-neutral-tone",
  success: "peer-checked:bg-success",
};

/* Thumb = track height − 4px; travel = track width − track height. */
const SIZES: Record<
  SwitchSize,
  {
    track: string;
    thumb: string;
    travel: string;
    label: string;
    description: string;
  }
> = {
  xs: {
    track: "h-4 w-7",
    thumb: "size-3",
    travel: "peer-checked:ltr:translate-x-3 peer-checked:rtl:-translate-x-3",
    label: CHOICE_LABEL_CLASSES.xs,
    description: TEXT_SMALL_CLASSES.xs,
  },
  sm: {
    track: "h-5 w-9",
    thumb: "size-4",
    travel: "peer-checked:ltr:translate-x-4 peer-checked:rtl:-translate-x-4",
    label: CHOICE_LABEL_CLASSES.sm,
    description: TEXT_SMALL_CLASSES.sm,
  },
  md: {
    track: "h-6 w-11",
    thumb: "size-5",
    travel: "peer-checked:ltr:translate-x-5 peer-checked:rtl:-translate-x-5",
    label: CHOICE_LABEL_CLASSES.md,
    description: TEXT_SMALL_CLASSES.md,
  },
  lg: {
    track: "h-7 w-12",
    thumb: "size-6",
    travel: "peer-checked:ltr:translate-x-5 peer-checked:rtl:-translate-x-5",
    label: CHOICE_LABEL_CLASSES.lg,
    description: TEXT_SMALL_CLASSES.lg,
  },
  xl: {
    track: "h-8 w-14",
    thumb: "size-7",
    travel: "peer-checked:ltr:translate-x-6 peer-checked:rtl:-translate-x-6",
    label: CHOICE_LABEL_CLASSES.xl,
    description: TEXT_SMALL_CLASSES.xl,
  },
  "2xl": {
    track: "h-9 w-16",
    thumb: "size-8",
    travel: "peer-checked:ltr:translate-x-7 peer-checked:rtl:-translate-x-7",
    label: CHOICE_LABEL_CLASSES["2xl"],
    description: TEXT_SMALL_CLASSES["2xl"],
  },
  "3xl": {
    track: "h-10 w-20",
    thumb: "size-9",
    travel: "peer-checked:ltr:translate-x-10 peer-checked:rtl:-translate-x-10",
    label: CHOICE_LABEL_CLASSES["3xl"],
    description: TEXT_SMALL_CLASSES["3xl"],
  },
};

/** The values of `labelPlacement`: the side of the switch the label sits on. */
export const SWITCH_LABEL_PLACEMENTS = ["end", "start"] as const;
/** A value of `labelPlacement`: the side of the switch the label sits on. */
export type SwitchLabelPlacement = (typeof SWITCH_LABEL_PLACEMENTS)[number];

/** Switch's props apart from its name, which `SwitchProps` adds. Every other `<input>` prop passes through to the checkbox. */
export interface SwitchBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "role" | "aria-label"
> {
  /** A muted line under the label, read after the name as the switch's description. Shows only with a visible `label`. */
  description?: ReactNode;
  /** The color the track fills with when the switch is on. */
  tone?: SwitchTone;
  /** Sets the track, thumb, label, and description sizes together. */
  size?: SwitchSize;
  /** The side of the switch the label sits on. Use `start` for a settings row, with `w-full` on `className` to push the switch to the far end. */
  labelPlacement?: SwitchLabelPlacement;
  /** An error message under the description. It marks the switch invalid and reaches screen readers through `aria-describedby`. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /**
   * Keeps the switch focusable and readable but stops the reader flipping it, with
   * `aria-readonly`. A native checkbox ignores `readOnly`, so Switch blocks the change itself.
   */
  readOnly?: boolean;
  /** An icon inside the thumb. It's the same on and off, so choose it from your own state to change it. Add `aria-hidden` to it; the switch's state is announced already. */
  thumbIcon?: ReactNode;
}

/** Switch's props. Pass a visible `label`, an `aria-label`, or an `id` your own Label points at: TypeScript rejects a switch with none of them. */
export type SwitchProps = SwitchBaseProps &
  (
    | {
        /** The visible label, which also names the switch for screen readers. Clicking it flips the switch. */
        label: ReactNode;
        /** Names the switch when it has no visible `label`. */
        "aria-label"?: string;
      }
    | {
        /** The visible label, which also names the switch for screen readers. Clicking it flips the switch. */
        label?: ReactNode;
        /** Names the switch when it has no visible `label`. */
        "aria-label": string;
      }
    | {
        /** The visible label, which also names the switch for screen readers. Clicking it flips the switch. */
        label?: ReactNode;
        /** Names the switch when it has no visible `label`. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
      }
  );

/**
 * Turns one setting on or off. It renders a native checkbox with `role="switch"`, so the
 * browser gives it its keys and form behavior, and draws a track and thumb that mirror in right to left.
 */
export function Switch({
  label,
  description,
  tone = "primary",
  size = "md",
  labelPlacement = "end",
  error,
  readOnly = false,
  thumbIcon,
  className,
  id,
  disabled,
  required,
  onClick,
  onChange,
  "aria-describedby": consumerDescribedBy,
  "aria-invalid": consumerInvalid,
  checked,
  ref,
  ...props
}: SwitchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  useCheckedAfterReset(inputRef, checked);
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  /* `error={true}` marks the control invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const sizes = SIZES[size];

  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    label && description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  /* Bare, the track alone is the target, under 24px tall at the small sizes: a label
     around it grows the hit area (2.5.8). With a visible label the row is the target. */
  const parts = (
    <>
      <input
        /* The checkbox under the drawn switch, which takes `ref` and every native prop. */
        data-slot="switch-input"
        ref={mergedRef}
        checked={checked}
        type="checkbox"
        role="switch"
        id={inputId}
        disabled={disabled}
        required={required}
        aria-readonly={readOnly || undefined}
        aria-invalid={consumerInvalid ?? (error ? true : undefined)}
        onClick={(event) => {
          /* A prevented click leaves the switch as it was, for the mouse, the label and Space. */
          if (readOnly) event.preventDefault();
          onClick?.(event);
        }}
        onChange={(event) => {
          /* React reports a change from the click even when it's prevented. */
          if (readOnly) return;
          onChange?.(event);
        }}
        /* Only when the description actually renders — it lives in the label branch. */
        aria-describedby={describedBy}
        className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-full disabled:cursor-not-allowed"
        {...props}
      />
      <span
        /* The track the thumb slides along, filled with the tone when on. */
        data-slot="switch-track"
        aria-hidden="true"
        className={cn(
          /* A solid track either way; the thumb's side says on or off, so the state never rests on hue. */
          "pointer-events-none absolute inset-0 rounded-full bg-border-strong transition-colors duration-base",
          /* forced-colors strips background colors, so the drawn track needs
  					   a border to stay visible in High Contrast Mode. */
          FORCED_COLORS_CONTROL_EDGE,
          TONES[tone],
          FOCUS_RING_PEER,
          /* The track's own fill can't show an error, so it takes a danger outline. */
          CHOICE_INVALID_PEER,
        )}
      />
      <span
        /* The round thumb, at the end side when on. */
        data-slot="switch-thumb"
        aria-hidden="true"
        className={cn(
          `${THUMB} pointer-events-none absolute start-0.5 top-0.5 transition-[translate] duration-base ease-out-expo`,
          `${FORCED_COLORS_CONTROL_EDGE} forced-colors:bg-[ButtonFace]`,
          "flex items-center justify-center text-text [&_svg]:size-[70%]",
          sizes.thumb,
          sizes.travel,
        )}
      >
        {thumbIcon}
      </span>
    </>
  );
  const trackClasses = cn("relative inline-flex shrink-0", sizes.track);
  const control = label ? (
    <span
      /* The box holding the track and thumb, beside the label. */
      data-slot="switch-control"
      className={trackClasses}
    >
      {parts}
    </span>
  ) : (
    <label
      /* The switch with its label, description, and error, or the switch alone. It takes `className`. */
      data-slot="switch"
      className={cn(
        trackClasses,
        TARGET_FLOOR,
        "has-disabled:opacity-50",
        className,
      )}
    >
      {parts}
    </label>
  );

  if (!label) return control;

  /* Same clean-name pattern as Checkbox: the label wraps only the label text. */
  return (
    <span
      /* The switch with its label, description, and error. It takes `className`. */
      data-slot="switch"
      className={cn(
        /* inline-flex so the row hugs its content; add w-full for a
				   settings row, where justify-between spreads label and control. */
        "inline-flex items-start gap-2.5",
        /* Placement flips visual order only — DOM order (and so focus and
				   announcement order) stays control-first either way. Settings rows
				   center the control against the whole text block, iOS-style. */
        labelPlacement === "start" &&
          "flex-row-reverse items-center justify-between",
        /* Read from the input, so a disabled fieldset around it counts too. */
        "has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      {control}
      <span className="min-w-0">
        <label
          /* The visible label. */
          data-slot="switch-label"
          htmlFor={inputId}
          className={cn(
            `${LABEL_TEXT} block`,
            !disabled && "cursor-pointer",
            sizes.label,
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
            /* The muted line under the label. */
            data-slot="switch-description"
            id={descriptionId}
            className={cn("block text-muted", sizes.description)}
          >
            {description}
          </span>
        )}
        {errorText && (
          <span
            /* The error message under the description. */
            data-slot="switch-error"
            id={errorId}
            className={cn("block text-danger-text", sizes.description)}
          >
            {errorText}
          </span>
        )}
      </span>
    </span>
  );
}
