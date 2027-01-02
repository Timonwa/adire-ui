"use client";

import { useId, useRef } from "react";
import type { ChangeEvent, ComponentProps, ReactNode } from "react";
import { GHOST_ITEM_CLASSES } from "@/lib/utils/button-classes";
import { cn } from "@/lib/utils/cn";
import {
  INNER_RADIUS_CLASSES,
  RADIUS_CLASSES,
  FOCUS_RING_PEER,
  type Radius,
  type Size,
  FIELD_LABEL,
  ICON_SIZE_CLASSES,
  FIELD_LABEL_CLASSES,
  CHOICE_DISABLED,
} from "@/lib/utils/scales";
import { useFormReset } from "@/lib/utils/state";

/** A value of `size`: each option's height, padding, text, and icon size, from `xs` to `3xl`. */
export type SegmentedControlSize = Size;
/** A value of `radius`: the corners of the track and the options, from `none` to `full`. */
export type SegmentedControlRadius = Radius;
/** The values of `orientation`: the options in a row or a column. */
export const SEGMENTED_CONTROL_ORIENTATIONS = [
  "horizontal",
  "vertical",
] as const;
/** A value of `orientation`: `horizontal` for a row, `vertical` for a column. */
export type SegmentedControlOrientation =
  (typeof SEGMENTED_CONTROL_ORIENTATIONS)[number];

const SIZES: Record<
  SegmentedControlSize,
  { segment: string; icon: string; legend: string; pad: string }
> = {
  xs: {
    segment: "h-6 px-2 text-xs",
    icon: ICON_SIZE_CLASSES.xs,
    legend: FIELD_LABEL_CLASSES.xs,
    pad: "p-1",
  },
  sm: {
    segment: "h-7 px-2.5 text-xs",
    icon: ICON_SIZE_CLASSES.sm,
    legend: FIELD_LABEL_CLASSES.sm,
    pad: "p-1",
  },
  md: {
    segment: "h-9 px-3 text-sm",
    icon: ICON_SIZE_CLASSES.md,
    legend: FIELD_LABEL_CLASSES.md,
    pad: "p-1",
  },
  lg: {
    segment: "h-10 px-3.5 text-sm",
    icon: ICON_SIZE_CLASSES.lg,
    legend: FIELD_LABEL_CLASSES.lg,
    pad: "p-1",
  },
  xl: {
    segment: "h-11 px-4 text-base",
    icon: ICON_SIZE_CLASSES.xl,
    legend: FIELD_LABEL_CLASSES.xl,
    pad: "p-1",
  },
  "2xl": {
    segment: "h-13 px-5 text-lg",
    icon: ICON_SIZE_CLASSES["2xl"],
    legend: FIELD_LABEL_CLASSES["2xl"],
    pad: "p-1.5",
  },
  "3xl": {
    segment: "h-15 px-6 text-xl",
    icon: ICON_SIZE_CLASSES["3xl"],
    legend: FIELD_LABEL_CLASSES["3xl"],
    pad: "p-1.5",
  },
};

/** One option in `options`. */
export interface SegmentedControlOption {
  /** The value `onValueChange` reports and a form submits when this option is chosen. Unique within the control. */
  value: string;
  /** The option's text, which is also its accessible name. */
  label: ReactNode;
  /** An icon before the text, sized to match `size`. Add `aria-hidden` to it, because the label names the option. */
  icon?: ReactNode;
  /** Makes this option unavailable while the others stay available. */
  disabled?: boolean;
}

/** SegmentedControl's props, plus every `<fieldset>` attribute except `onChange` and `defaultValue`. */
export interface SegmentedControlProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange" | "defaultValue"
> {
  /** The group's name, rendered as its `<legend>`: what the reader is choosing, such as "Sort by". */
  label: string;
  /** Hides the legend from view. Screen readers still read it as the group's name. */
  hideLabel?: boolean;
  /**
   * Shows each option as its icon alone. The label stays as the accessible name, and a
   * string label becomes the option's `title` tooltip. An option with no `icon` keeps its text.
   */
  hideOptionLabels?: boolean;
  /** The options, in order. Each has a `value` and a `label`, and can have an `icon` or be `disabled`. */
  options: SegmentedControlOption[];
  /**
   * The `name` of every radio inside, which a form submits the chosen value under. It
   * groups them for the arrow keys.
   * @default A name generated for this control
   */
  name?: string;
  /**
   * The value of the option chosen at first, when you don't pass `value`.
   * @default The first option that isn't disabled
   */
  defaultValue?: string;
  /** The chosen option's value, when you keep it in state. Pair it with `onValueChange`. */
  value?: string;
  /** Called with the option's `value` when the reader chooses one. */
  onValueChange?: (value: string) => void;
  /** Sets each option's height, padding, text, and icon size together. */
  size?: SegmentedControlSize;
  /** Sets the track's corners. The selected option's corners sit one step tighter, so the two curves nest. */
  radius?: SegmentedControlRadius;
  /** Stretches the track to fill its container and shares the width between the options. */
  fullWidth?: boolean;
  /** Disables every option, through the native `disabled` attribute on the `<fieldset>`. */
  disabled?: boolean;
  /** Shows the choice but stops it changing. The chosen option stays focusable and a form still submits it. */
  readOnly?: boolean;
  /**
   * Lays the options out in a row, or in a column.
   * @default "horizontal"
   */
  orientation?: SegmentedControlOrientation;
}

/* A row too long for its space scrolls, and choosing a half-hidden option leaves it cut off
   unless it's scrolled into view. */
const showOption = (radio: HTMLInputElement) =>
  radio.parentElement?.scrollIntoView({ block: "nearest", inline: "nearest" });

/**
 * A row of options where the reader picks one, such as a sort order or a view. It's a
 * `<fieldset>` of native radios, so the arrow keys move between options and a form
 * submits the choice. Uncontrolled, it works before any JavaScript loads.
 */
export function SegmentedControl({
  label,
  hideLabel = false,
  hideOptionLabels = false,
  options,
  name: nameProp,
  defaultValue,
  value,
  onValueChange,
  size = "md",
  radius = "md",
  fullWidth = false,
  disabled = false,
  readOnly = false,
  orientation = "horizontal",
  className,
  ...props
}: SegmentedControlProps) {
  const baseId = useId();
  const name = nameProp ?? baseId;
  const vertical = orientation === "vertical";
  const sizes = SIZES[size];
  const controlled = value !== undefined;
  /* One view is always showing, so one option is always chosen. */
  const initialValue =
    defaultValue ?? options.find((option) => !option.disabled)?.value;

  const trackRef = useRef<HTMLDivElement>(null);
  /* The browser puts the radios back to how they first rendered, which may not be the
     value now, and React leaves alone what it thinks hasn't changed. */
  useFormReset(trackRef, () => {
    if (value === undefined) return;
    const radios =
      trackRef.current?.querySelectorAll<HTMLInputElement>("input");
    for (const radio of radios ?? []) radio.checked = radio.value === value;
  });

  return (
    <fieldset
      /* The `<fieldset>` around the whole control. It takes `className`. */
      data-slot="segmented-control"
      disabled={disabled}
      /* A fieldset can't be read-only, so a read-only one is a radiogroup, which can. */
      {...(readOnly && { role: "radiogroup", "aria-readonly": true })}
      /* min-w-0 defeats the UA's fieldset { min-inline-size: min-content },
			   which would otherwise stop the track ever overflowing. */
      className={cn(
        "block min-w-0",
        fullWidth ? "w-full" : "max-w-full",
        className,
      )}
      {...props}
    >
      <legend
        /* The `<legend>` that names the group. */
        data-slot="segmented-control-label"
        className={cn(hideLabel ? "sr-only" : cn(FIELD_LABEL, sizes.legend))}
      >
        {label}
      </legend>

      <div
        /* The track that holds the options. */
        data-slot="segmented-control-track"
        ref={trackRef}
        className={cn(
          "inline-flex gap-0.5 bg-neutral-soft",
          vertical && "flex-col",
          /* Scrolls rather than wraps — a track split over two lines reads as a
					   layout bug. */
          "max-w-full overflow-x-auto scrollbar-none",
          fullWidth && cn("flex w-full", vertical && "flex-col"),
          RADIUS_CLASSES[radius],
          sizes.pad,
          disabled && CHOICE_DISABLED,
        )}
      >
        {options.map((option, index) => {
          /* From the index, not the value: a value with a space would make an invalid id. */
          const id = `${baseId}-${index}`;
          const checked = controlled ? value === option.value : undefined;
          const isChosen = (controlled ? value : initialValue) === option.value;
          /* Read-only: only the chosen radio stays enabled, focusable and submitted; the
             others can't be picked. */
          const isLocked = readOnly && !isChosen;
          /* Without an icon, hiding the text would leave the segment blank. */
          const iconOnly = hideOptionLabels && Boolean(option.icon);

          return (
            /* Wrapped per option: peer-* is a sibling selector, so a flat row
						   would style every label at once. */
            <span
              key={option.value}
              /* min-w-fit, so fullWidth shares out spare space but never squeezes
							   a label into an ellipsis — the track scrolls instead. `relative`
							   anchors the sr-only radio here: unanchored, it sits against the
							   nearest positioned ancestor, and focusing it on click scrolls a
							   drawer to wherever that lands. */
              className={cn(
                "relative inline-flex",
                fullWidth && !vertical ? "min-w-fit flex-1" : "shrink-0",
              )}
            >
              <input
                type="radio"
                id={id}
                name={name}
                value={option.value}
                disabled={option.disabled || isLocked}
                className="peer sr-only"
                {...(controlled
                  ? {
                      checked,
                      onChange: (event: ChangeEvent<HTMLInputElement>) => {
                        showOption(event.currentTarget);
                        onValueChange?.(option.value);
                      },
                    }
                  : {
                      defaultChecked: initialValue === option.value,
                      onChange: onValueChange
                        ? (event: ChangeEvent<HTMLInputElement>) => {
                            showOption(event.currentTarget);
                            onValueChange(option.value);
                          }
                        : undefined,
                    })}
              />
              <label
                htmlFor={id}
                /* One option: the label that draws it, with its radio hidden beside it. */
                data-slot="segmented-control-item"
                /* Tooltip only: the name comes from the text inside the label. */
                title={
                  iconOnly && typeof option.label === "string"
                    ? option.label
                    : undefined
                }
                className={cn(
                  "flex w-full items-center justify-center gap-1.5 whitespace-nowrap font-medium",
                  "transition-colors duration-fast",
                  /* Unselected only: hovering the selected segment would imply it
									   can be activated again. */
                  GHOST_ITEM_CLASSES.peer,
                  "peer-checked:bg-surface-raised peer-checked:text-accent-text peer-checked:shadow-1",
                  /* Ring on the label — the radio itself is sr-only. */
                  FOCUS_RING_PEER,
                  /* forced-colors drops the color; borrow the system selection. Without
                     forced-color-adjust: none the browser paints a Canvas backplate
                     behind the HighlightText words, and they vanish; the ring then needs
                     a system color of its own. */
                  "peer-checked:forced-colors:bg-[Highlight] peer-checked:forced-colors:text-[HighlightText] peer-checked:forced-colors:forced-color-adjust-none forced-colors:peer-focus-visible:outline-[CanvasText]",
                  isLocked
                    ? "cursor-default"
                    : "peer-disabled:cursor-not-allowed",
                  /* With the whole control off, its track fades instead. */
                  !isLocked && !disabled && "peer-disabled:opacity-50",
                  !disabled &&
                    !option.disabled &&
                    !readOnly &&
                    "cursor-pointer",
                  INNER_RADIUS_CLASSES[radius],
                  sizes.segment,
                  sizes.icon,
                )}
              >
                {option.icon}
                {iconOnly ? (
                  <span className="sr-only">{option.label}</span>
                ) : (
                  option.label
                )}
              </label>
            </span>
          );
        })}
      </div>
    </fieldset>
  );
}
