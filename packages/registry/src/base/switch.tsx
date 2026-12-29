"use client";

import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { TARGET_FLOOR, type Size, type Tone } from "@/lib/utils/scales";

/** A value of `tone`: the color the track fills with when the switch is on. */
export type SwitchTone = Tone;
/** A value of `size`: the track, thumb, label and description sizes together, from `xs` to `3xl`. */
export type SwitchSize = Size;

/* Local: these are peer-checked: variants, painting the track only when the input
   behind them is on. A plain fill cannot express that. */
const TONES: Record<SwitchTone, string> = {
  primary: "peer-checked:bg-accent",
  secondary: "peer-checked:bg-secondary",
  neutral: "peer-checked:bg-neutral-tone",
  success: "peer-checked:bg-success",
  /* The yellow can't hold the thumb at 3:1, so warning fills with its text color. */
  warning: "peer-checked:bg-warning-text",
  danger: "peer-checked:bg-danger",
  info: "peer-checked:bg-info",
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
    label: "text-xs",
    description: "text-2xs",
  },
  sm: {
    track: "h-5 w-9",
    thumb: "size-4",
    travel: "peer-checked:ltr:translate-x-4 peer-checked:rtl:-translate-x-4",
    label: "text-sm",
    description: "text-xs",
  },
  md: {
    track: "h-6 w-11",
    thumb: "size-5",
    travel: "peer-checked:ltr:translate-x-5 peer-checked:rtl:-translate-x-5",
    label: "text-sm",
    description: "text-xs",
  },
  lg: {
    track: "h-7 w-12",
    thumb: "size-6",
    travel: "peer-checked:ltr:translate-x-5 peer-checked:rtl:-translate-x-5",
    label: "text-base",
    description: "text-sm",
  },
  xl: {
    track: "h-8 w-14",
    thumb: "size-7",
    travel: "peer-checked:ltr:translate-x-6 peer-checked:rtl:-translate-x-6",
    label: "text-lg",
    description: "text-base",
  },
  "2xl": {
    track: "h-9 w-16",
    thumb: "size-8",
    travel: "peer-checked:ltr:translate-x-7 peer-checked:rtl:-translate-x-7",
    label: "text-xl",
    description: "text-lg",
  },
  "3xl": {
    track: "h-10 w-20",
    thumb: "size-9",
    travel: "peer-checked:ltr:translate-x-10 peer-checked:rtl:-translate-x-10",
    label: "text-2xl",
    description: "text-xl",
  },
};

/** A value of `labelPlacement`: the side of the switch the label sits on. */
export type SwitchLabelPlacement = "start" | "end";

/** Switch's props apart from its name, which `SwitchProps` adds. Every other `<input>` prop passes through to the checkbox. */
export interface SwitchBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "role" | "aria-label"
> {
  /** A muted line under the label, read after the name as the switch's description. Shows only with a visible `label`. */
  description?: ReactNode;
  /** The color the track fills with when the switch is on. */
  tone?: SwitchTone;
  /** Sets the track, thumb, label and description sizes together. */
  size?: SwitchSize;
  /** The side of the switch the label sits on. Use `start` for a settings row, with `w-full` on `className` to push the switch to the far end. */
  labelPlacement?: SwitchLabelPlacement;
}

/** Switch's props. It takes a visible `label` or an `aria-label`, so TypeScript rejects a switch with no name. */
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
  className,
  id,
  disabled,
  required,
  "aria-describedby": consumerDescribedBy,
  ...props
}: SwitchProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const sizes = SIZES[size];

  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    label && description ? descriptionId : undefined,
  );

  /* Bare, the track alone is the target, under 24px tall at the small sizes: a label
     around it grows the hit area (2.5.8). With a visible label the row is the target. */
  const Control = label ? "span" : "label";
  const control = (
    <Control
      className={cn(
        "relative inline-flex shrink-0",
        !label && TARGET_FLOOR,
        sizes.track,
        !label && className,
      )}
    >
      <input
        /* The checkbox under the drawn switch, which takes `ref` and every native prop. */
        data-slot="switch"
        type="checkbox"
        role="switch"
        id={inputId}
        disabled={disabled}
        required={required}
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
          "forced-colors:border forced-colors:border-[ButtonBorder]",
          TONES[tone],
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus",
          "peer-disabled:opacity-50",
        )}
      />
      <span
        /* The round thumb, at the end side when on. */
        data-slot="switch-thumb"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute start-0.5 top-0.5 rounded-full bg-surface-raised shadow-1 transition-[translate] duration-base ease-out-expo",
          "forced-colors:border forced-colors:border-[ButtonBorder] forced-colors:bg-[ButtonFace]",
          sizes.thumb,
          sizes.travel,
          "peer-disabled:opacity-70",
        )}
      />
    </Control>
  );

  if (!label) return control;

  /* Same clean-name pattern as Checkbox: the label wraps only the label text. */
  return (
    <span
      className={cn(
        /* inline-flex so the row hugs its content; add w-full for a
				   settings row, where justify-between spreads label and control. */
        "inline-flex items-start gap-2.5",
        /* Placement flips visual order only — DOM order (and so focus and
				   announcement order) stays control-first either way. Settings rows
				   center the control against the whole text block, iOS-style. */
        labelPlacement === "start" &&
          "flex-row-reverse items-center justify-between",
        disabled && "cursor-not-allowed opacity-70",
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
            "block font-medium text-text",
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
      </span>
    </span>
  );
}
