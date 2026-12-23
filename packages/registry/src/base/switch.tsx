"use client";

import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { TARGET_FLOOR, type Size, type Tone } from "@/lib/utils/scales";

export type SwitchTone = Tone;
export type SwitchSize = Size;

/* Local: these are peer-checked: variants, painting the track only when the input
   behind them is on. A plain fill cannot express that. */
const TONES: Record<SwitchTone, string> = {
  primary: "peer-checked:border-accent peer-checked:bg-accent",
  secondary: "peer-checked:border-secondary peer-checked:bg-secondary",
  neutral: "peer-checked:border-neutral-tone peer-checked:bg-neutral-tone",
  success: "peer-checked:border-success peer-checked:bg-success",
  /* The yellow can't hold the thumb at 3:1, so warning fills with its text color. */
  warning: "peer-checked:border-warning-text peer-checked:bg-warning-text",
  danger: "peer-checked:border-danger peer-checked:bg-danger",
  info: "peer-checked:border-info peer-checked:bg-info",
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

export type SwitchLabelPlacement = "start" | "end";

export interface SwitchBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "role" | "aria-label"
> {
  /** Muted helper line under the label, wired via aria-describedby. */
  description?: ReactNode;
  tone?: SwitchTone;
  size?: SwitchSize;
  /** Which side of the control the label sits — "start" for settings rows. */
  labelPlacement?: SwitchLabelPlacement;
}

/**
 * Carries either a visible `label` or an explicit `aria-label` — the type
 * refuses a nameless control.
 */
export type SwitchProps = SwitchBaseProps &
  (
    | { label: ReactNode; "aria-label"?: string }
    | { label?: ReactNode; "aria-label": string }
  );

/**
 * Toggle switch over a real checkbox — role="switch" semantics, keyboard and
 * form behavior for free, with a drawn track and thumb that mirror in RTL.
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
  const describedBy =
    [consumerDescribedBy, label && description ? descriptionId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;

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
      {/* Track. */}
      <span
        data-slot="switch-track"
        aria-hidden="true"
        className={cn(
          /* Off is an outline on a faint fill and on is a solid fill, so the state reads without comparing hues. */
          "pointer-events-none absolute inset-0 rounded-full border border-border-strong bg-field transition-colors duration-base",
          /* forced-colors strips background colors, so the drawn track needs
					   a border to stay visible in High Contrast Mode. */
          "forced-colors:border forced-colors:border-[ButtonBorder]",
          TONES[tone],
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus",
          "peer-disabled:opacity-50",
        )}
      />
      {/* Thumb. */}
      <span
        data-slot="switch-thumb"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute start-0.5 top-0.5 rounded-full scale-75 bg-border-strong transition-[translate,scale,background-color] duration-base ease-out-expo peer-checked:scale-100 peer-checked:bg-surface-raised peer-checked:shadow-1",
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
