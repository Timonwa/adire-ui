"use client";

import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { FILL_TONES, type Size, type Tone } from "@/lib/utils/scales";

/** A value of `tone`: the color the track fills with when the second option is chosen. */
export type DualToggleTone = Tone;
/** A value of `size`: the track, thumb and option label sizes together, from `xs` to `3xl`. */
export type DualToggleSize = Size;

/* Same geometry as Switch: thumb = track height − 4px, travel = width − height. */
const SIZES: Record<
  DualToggleSize,
  { track: string; thumb: string; travel: string; label: string }
> = {
  xs: {
    track: "h-4 w-7",
    thumb: "size-3",
    travel: "ltr:translate-x-3 rtl:-translate-x-3",
    label: "text-xs",
  },
  sm: {
    track: "h-5 w-9",
    thumb: "size-4",
    travel: "ltr:translate-x-4 rtl:-translate-x-4",
    label: "text-sm",
  },
  md: {
    track: "h-6 w-11",
    thumb: "size-5",
    travel: "ltr:translate-x-5 rtl:-translate-x-5",
    label: "text-sm",
  },
  lg: {
    track: "h-7 w-12",
    thumb: "size-6",
    travel: "ltr:translate-x-5 rtl:-translate-x-5",
    label: "text-base",
  },
  xl: {
    track: "h-8 w-14",
    thumb: "size-7",
    travel: "ltr:translate-x-6 rtl:-translate-x-6",
    label: "text-lg",
  },
  "2xl": {
    track: "h-9 w-16",
    thumb: "size-8",
    travel: "ltr:translate-x-7 rtl:-translate-x-7",
    label: "text-xl",
  },
  "3xl": {
    track: "h-10 w-20",
    thumb: "size-9",
    travel: "ltr:translate-x-10 rtl:-translate-x-10",
    label: "text-2xl",
  },
};

/** One of DualToggle's two options. */
export interface DualToggleOption {
  /** What `onValueChange` reports, and what the form submits, when this option is chosen. */
  value: string;
  /** The option's visible text, which also names its radio. */
  label: ReactNode;
}

/** DualToggle's props. Every other `<div>` prop passes through to the group. */
export interface DualToggleProps extends Omit<
  ComponentProps<"div">,
  "onChange"
> {
  /** Names the group for screen readers, such as "Price". It isn't shown. */
  label: string;
  /** The two options. The first sits at the reading start, the second at the end. */
  options: [DualToggleOption, DualToggleOption];
  /**
   * The chosen option's `value`. DualToggle keeps no state of its own, so pass back what `onValueChange` reports.
   * @default The first option's `value`
   */
  value?: string;
  /** Called with an option's `value` when it's chosen from its label, the track or the arrow keys. */
  onValueChange: (value: string) => void;
  /**
   * The radios' shared `name`, under which a form submits the chosen `value`.
   * @default An id from `useId`
   */
  name?: string;
  /** The color the track fills with when the second option is chosen. */
  tone?: DualToggleTone;
  /** Sets the track, thumb and option label sizes together. */
  size?: DualToggleSize;
  /** Stops both options from being chosen, and takes them out of the Tab order. */
  disabled?: boolean;
}

/**
 * A choice between two values, such as Retail and Wholesale, with a switch-style track
 * between their labels. It's built from native radios, so arrow keys move between them and
 * screen readers announce a named group with one option chosen. For one setting on or off, use Switch.
 */
export function DualToggle({
  label,
  options,
  value,
  onValueChange,
  name,
  tone = "primary",
  size = "md",
  disabled = false,
  className,
  ...props
}: DualToggleProps) {
  const autoName = useId();
  const groupName = name ?? autoName;
  const [start, end] = options;
  const selected = value ?? start.value;
  const isEnd = selected === end.value;
  const sizes = SIZES[size];

  /* One radio + label per option; the label shows the focus ring for its
	   visually-hidden radio via peer-focus-visible. */
  const option = (item: DualToggleOption) => {
    const optionId = `${groupName}-${item.value}`;
    const isSelected = selected === item.value;
    /* Each pair is wrapped: peer-* is a sibling selector, so a flat layout
		   would light up BOTH labels when either radio takes focus. */
    return (
      <span
        /* One option: its hidden radio and its label. */
        data-slot="dual-toggle-item"
        className="inline-flex"
      >
        <input
          type="radio"
          id={optionId}
          name={groupName}
          value={item.value}
          checked={isSelected}
          disabled={disabled}
          onChange={() => onValueChange(item.value)}
          className="peer sr-only"
        />
        <label
          /* An option's visible label, which shows the focus ring for its radio. */
          data-slot="dual-toggle-label"
          htmlFor={optionId}
          className={cn(
            "rounded-sm font-medium transition-colors duration-fast",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus",
            !disabled && "cursor-pointer",
            sizes.label,
            isSelected ? "text-nav-item-hover" : "text-nav-item",
          )}
        >
          {item.label}
        </label>
      </span>
    );
  };

  return (
    <div
      /* The radio group holding both options and the track. */
      data-slot="dual-toggle"
      role="radiogroup"
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-2.5",
        disabled && "cursor-not-allowed opacity-70",
        className,
      )}
      {...props}
    >
      {option(start)}
      {/* Decoration — the radios own behavior; clicking flips to the other value.
			    A <span>, not a <button>: tabIndex={-1} still allows CLICK focus, which
			    would put focus inside an aria-hidden subtree. */}
      <span
        /* The track between the labels. Clicking it chooses the other option. */
        data-slot="dual-toggle-track"
        aria-hidden="true"
        onClick={
          disabled
            ? undefined
            : () => onValueChange(isEnd ? start.value : end.value)
        }
        className={cn(
          "relative shrink-0 rounded-full transition-colors duration-base",
          /* Forced colors drops both fills, so the track keeps an edge (an outline, which
             moves nothing) and the thumb a system color: its side shows the choice. */
          "forced-colors:outline forced-colors:outline-[CanvasText]",
          sizes.track,
          isEnd ? FILL_TONES[tone] : "bg-border-strong",
          !disabled && "cursor-pointer",
        )}
      >
        <span
          /* The round thumb, on the side of the chosen option. */
          data-slot="dual-toggle-thumb"
          className={cn(
            "absolute start-0.5 top-0.5 rounded-full bg-surface-raised shadow-1 transition-transform duration-base ease-out-expo",
            "forced-colors:bg-[CanvasText]",
            sizes.thumb,
            isEnd && sizes.travel,
          )}
        />
      </span>
      {option(end)}
    </div>
  );
}
