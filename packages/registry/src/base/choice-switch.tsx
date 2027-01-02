"use client";

import { useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useControllableState, useFormReset } from "@/lib/utils/state";
import {
  FOCUS_RING_PEER,
  type Size,
  CHOICE_LABEL_CLASSES,
  THUMB,
  CHOICE_DISABLED,
} from "@/lib/utils/scales";

/** A value of `size`: the track, thumb, and option label sizes together, from `xs` to `3xl`. */
export type ChoiceSwitchSize = Size;

/* Same geometry as Switch: thumb = track height − 4px, travel = width − height. */
const SIZES: Record<
  ChoiceSwitchSize,
  { track: string; thumb: string; travel: string; label: string }
> = {
  xs: {
    track: "h-4 w-7",
    thumb: "size-3",
    travel: "ltr:translate-x-3 rtl:-translate-x-3",
    label: CHOICE_LABEL_CLASSES.xs,
  },
  sm: {
    track: "h-5 w-9",
    thumb: "size-4",
    travel: "ltr:translate-x-4 rtl:-translate-x-4",
    label: CHOICE_LABEL_CLASSES.sm,
  },
  md: {
    track: "h-6 w-11",
    thumb: "size-5",
    travel: "ltr:translate-x-5 rtl:-translate-x-5",
    label: CHOICE_LABEL_CLASSES.md,
  },
  lg: {
    track: "h-7 w-12",
    thumb: "size-6",
    travel: "ltr:translate-x-5 rtl:-translate-x-5",
    label: CHOICE_LABEL_CLASSES.lg,
  },
  xl: {
    track: "h-8 w-14",
    thumb: "size-7",
    travel: "ltr:translate-x-6 rtl:-translate-x-6",
    label: CHOICE_LABEL_CLASSES.xl,
  },
  "2xl": {
    track: "h-9 w-16",
    thumb: "size-8",
    travel: "ltr:translate-x-7 rtl:-translate-x-7",
    label: CHOICE_LABEL_CLASSES["2xl"],
  },
  "3xl": {
    track: "h-10 w-20",
    thumb: "size-9",
    travel: "ltr:translate-x-10 rtl:-translate-x-10",
    label: CHOICE_LABEL_CLASSES["3xl"],
  },
};

/** One of ChoiceSwitch's two options. */
export interface ChoiceSwitchOption {
  /** What `onValueChange` reports, and what the form submits, when this option is chosen. */
  value: string;
  /** The option's visible text, which also names its radio. */
  label: ReactNode;
  /** Stops this option being chosen, while the other stays available. */
  disabled?: boolean;
}

/** ChoiceSwitch's props. Every other `<div>` prop passes through to the group. */
export interface ChoiceSwitchProps extends Omit<
  ComponentProps<"div">,
  "onChange"
> {
  /** Names the group for screen readers, such as "Price". It isn't shown. */
  label: string;
  /** The two options. The first sits at the reading start, the second at the end. */
  options: [ChoiceSwitchOption, ChoiceSwitchOption];
  /** The chosen option's `value`, to control the choice. Pair it with `onValueChange`. */
  value?: string;
  /**
   * The option chosen at first, when you don't control the choice with `value`.
   * @default The first option's `value`
   */
  defaultValue?: string;
  /** Called with an option's `value` when it's chosen from its label, the track, or the arrow keys. */
  onValueChange?: (value: string) => void;
  /**
   * The radios' shared `name`, under which a form submits the chosen `value`.
   * @default An id from `useId`
   */
  name?: string;
  /** Sets the track, thumb, and option label sizes together. */
  size?: ChoiceSwitchSize;
  /** Stops both options from being chosen, and takes them out of the Tab order. */
  disabled?: boolean;
  /**
   * Keeps both options focusable and readable but stops the reader changing the choice,
   * with `aria-readonly` on the group.
   */
  readOnly?: boolean;
}

/**
 * A choice between two values, such as Retail and Wholesale, with a switch-style track
 * between their labels. It's built from native radios, so arrow keys move between them and
 * screen readers announce a named group with one option chosen. For one setting on or off, use Switch.
 */
export function ChoiceSwitch({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  size = "md",
  disabled = false,
  readOnly = false,
  className,
  ...props
}: ChoiceSwitchProps) {
  const itemRef = useRef<HTMLSpanElement>(null);
  const autoName = useId();
  const idBase = useId();
  const groupName = name ?? autoName;
  const [start, end] = options;
  const [chosen, setChosen] = useControllableState(value, {
    defaultValue: defaultValue ?? start.value,
    onValueChange,
    resetWith: itemRef,
  });
  const selected = chosen ?? start.value;
  /* The browser puts the radios back to how they first rendered, which may not be the
     value now, and React leaves alone what it thinks hasn't changed. */
  useFormReset(itemRef, () => {
    const radios =
      itemRef.current?.parentElement?.querySelectorAll<HTMLInputElement>(
        "input",
      );
    for (const radio of radios ?? []) radio.checked = radio.value === selected;
  });
  const choose = (item: ChoiceSwitchOption) => {
    if (readOnly || disabled || item.disabled) return;
    setChosen(item.value);
  };
  const isEnd = selected === end.value;
  const sizes = SIZES[size];

  /* One radio + label per option; the label shows the focus ring for its
	   visually-hidden radio via peer-focus-visible. */
  const option = (item: ChoiceSwitchOption, index: number) => {
    /* From useId and the index, not the value, which may hold a space. */
    const optionId = `${idBase}-${index}`;
    const isSelected = selected === item.value;
    const isDisabled = disabled || Boolean(item.disabled);
    /* Each pair is wrapped: peer-* is a sibling selector, so a flat layout
		   would light up BOTH labels when either radio takes focus. */
    return (
      <span
        ref={index === 0 ? itemRef : undefined}
        /* One option: its hidden radio and its label. */
        data-slot="choice-switch-item"
        className="inline-flex"
      >
        <input
          type="radio"
          id={optionId}
          name={groupName}
          value={item.value}
          checked={isSelected}
          disabled={isDisabled}
          onChange={() => choose(item)}
          className="peer sr-only"
        />
        <label
          /* An option's visible label, which shows the focus ring for its radio. */
          data-slot="choice-switch-label"
          htmlFor={optionId}
          className={cn(
            "rounded-sm font-medium transition-colors duration-fast",
            FOCUS_RING_PEER,
            isDisabled ? "cursor-not-allowed" : "cursor-pointer",
            /* With both off, the whole group fades instead. */
            isDisabled && !disabled && "opacity-50",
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
      /* The radio group that holds both options and the track. It takes `className`. */
      data-slot="choice-switch"
      role="radiogroup"
      aria-label={label}
      aria-readonly={readOnly || undefined}
      className={cn(
        "inline-flex items-center gap-2.5",
        disabled && CHOICE_DISABLED,
        className,
      )}
      {...props}
    >
      {option(start, 0)}
      {/* Decoration — the radios own behavior; clicking flips to the other value.
			    A <span>, not a <button>: tabIndex={-1} still allows CLICK focus, which
			    would put focus inside an aria-hidden subtree. */}
      <span
        /* The track between the labels. Clicking it chooses the other option. */
        data-slot="choice-switch-track"
        aria-hidden="true"
        onClick={disabled ? undefined : () => choose(isEnd ? start : end)}
        className={cn(
          "relative shrink-0 rounded-full transition-colors duration-base",
          /* Forced colors drops both fills, so the track keeps an edge (an outline, which
             moves nothing) and the thumb a system color: its side shows the choice. */
          "forced-colors:outline forced-colors:outline-[CanvasText]",
          sizes.track,
          isEnd ? "bg-accent" : "bg-border-strong",
          !disabled && "cursor-pointer",
        )}
      >
        <span
          /* The round thumb, on the side of the chosen option. */
          data-slot="choice-switch-thumb"
          className={cn(
            `${THUMB} absolute start-0.5 top-0.5 transition-transform duration-base ease-out-expo`,
            "forced-colors:bg-[CanvasText]",
            sizes.thumb,
            isEnd && sizes.travel,
          )}
        />
      </span>
      {option(end, 1)}
    </div>
  );
}
