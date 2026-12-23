import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { Radius, Size, Tone } from "@/lib/utils/scales";

export type SegmentedControlTone = Tone;
export type SegmentedControlSize = Size;
export type SegmentedControlRadius = Radius;

/* Local: peer-checked: variants again, painting the selected segment from the state
   of the radio behind it. */
const TONES: Record<SegmentedControlTone, string> = {
  primary: "peer-checked:bg-accent peer-checked:text-on-accent",
  secondary: "peer-checked:bg-secondary peer-checked:text-on-secondary",
  neutral: "peer-checked:bg-neutral-tone peer-checked:text-on-neutral",
  success: "peer-checked:bg-success peer-checked:text-on-success",
  warning: "peer-checked:bg-warning peer-checked:text-on-warning",
  danger: "peer-checked:bg-danger peer-checked:text-on-danger",
  info: "peer-checked:bg-info peer-checked:text-on-info",
};

const SIZES: Record<
  SegmentedControlSize,
  { segment: string; icon: string; legend: string; pad: string }
> = {
  xs: {
    segment: "h-6 px-2 text-xs",
    icon: "[&_svg]:size-3",
    legend: "text-xs",
    pad: "p-0.5",
  },
  sm: {
    segment: "h-7 px-2.5 text-xs",
    icon: "[&_svg]:size-3.5",
    legend: "text-xs",
    pad: "p-0.5",
  },
  md: {
    segment: "h-9 px-3 text-sm",
    icon: "[&_svg]:size-4",
    legend: "text-sm",
    pad: "p-1",
  },
  lg: {
    segment: "h-10 px-3.5 text-sm",
    icon: "[&_svg]:size-4",
    legend: "text-sm",
    pad: "p-1",
  },
  xl: {
    segment: "h-11 px-4 text-base",
    icon: "[&_svg]:size-5",
    legend: "text-base",
    pad: "p-1",
  },
  "2xl": {
    segment: "h-13 px-5 text-lg",
    icon: "[&_svg]:size-6",
    legend: "text-lg",
    pad: "p-1.5",
  },
  "3xl": {
    segment: "h-15 px-6 text-xl",
    icon: "[&_svg]:size-7",
    legend: "text-xl",
    pad: "p-1.5",
  },
};

/* Segment sits one step tighter so its corners follow the track's. */
/* Radius pairs: the outer track, and the segment inside it one step tighter so the
   two curves nest. Edit here rather than in scales — the shared radii set the track's
   value, this sets the relationship. */
const TRACK_RADII: Record<
  SegmentedControlRadius,
  { track: string; segment: string }
> = {
  none: { track: "rounded-none", segment: "rounded-none" },
  xs: { track: "rounded-xs", segment: "rounded-xs" },
  sm: { track: "rounded-sm", segment: "rounded-xs" },
  md: { track: "rounded-md", segment: "rounded-sm" },
  lg: { track: "rounded-lg", segment: "rounded-md" },
  xl: { track: "rounded-xl", segment: "rounded-lg" },
  "2xl": { track: "rounded-2xl", segment: "rounded-xl" },
  "3xl": { track: "rounded-3xl", segment: "rounded-2xl" },
  full: { track: "rounded-full", segment: "rounded-full" },
};

export interface SegmentedControlOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange" | "defaultValue"
> {
  /** Group name for the legend — say what is being chosen ("Sort by"). */
  label: string;
  /** Hides the legend visually while keeping it for assistive tech. */
  hideLabel?: boolean;
  /**
   * Draws each option as its icon alone; the label stays on as the accessible
   * name and becomes the option's tooltip. An option with no `icon` keeps its text.
   */
  hideOptionLabels?: boolean;
  options: SegmentedControlOption[];
  /**
   * Radio group name. Required: it groups the inputs for arrow-key navigation
   * and is the key the value arrives under on form submit.
   */
  name: string;
  /** Uncontrolled starting value — works with no JavaScript at all. */
  defaultValue?: string;
  /** Controlled value. Pair with onValueChange. */
  value?: string;
  onValueChange?: (value: string) => void;
  tone?: SegmentedControlTone;
  size?: SegmentedControlSize;
  radius?: SegmentedControlRadius;
  /** Stretch to fill the container, splitting the width evenly. */
  fullWidth?: boolean;
  disabled?: boolean;
}

/**
 * A row of mutually exclusive options — sort orders, filters, view modes.
 * Built from real radios in a fieldset, so arrow keys move between options, the
 * group is announced with its legend, and it submits inside a plain form. The
 * selected styling is `peer-checked:`, which means the uncontrolled version
 * needs no JavaScript and no client boundary.
 *
 * For exactly two options with a switch-style track, use dual-toggle. For
 * switching between panels of content, use tabs.
 */
export function SegmentedControl({
  label,
  hideLabel = false,
  hideOptionLabels = false,
  options,
  name,
  defaultValue,
  value,
  onValueChange,
  tone = "primary",
  size = "md",
  radius = "md",
  fullWidth = false,
  disabled = false,
  className,
  ...props
}: SegmentedControlProps) {
  const sizes = SIZES[size];
  const radii = TRACK_RADII[radius];
  const controlled = value !== undefined;

  return (
    <fieldset
      data-slot="segmented-control"
      disabled={disabled}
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
        data-slot="segmented-control-label"
        className={cn(
          hideLabel
            ? "sr-only"
            : cn("mb-1.5 font-medium text-text", sizes.legend),
        )}
      >
        {label}
      </legend>

      <div
        data-slot="segmented-control-track"
        className={cn(
          "inline-flex gap-0.5 bg-neutral-soft",
          "ring-1 ring-border-strong ring-inset",
          /* Scrolls rather than wraps — a track split over two lines reads as a
					   layout bug. */
          "max-w-full overflow-x-auto scrollbar-none",
          fullWidth && "flex w-full",
          radii.track,
          sizes.pad,
          disabled && "cursor-not-allowed opacity-70",
        )}
      >
        {options.map((option) => {
          const id = `${name}-${option.value}`;
          const checked = controlled ? value === option.value : undefined;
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
                fullWidth ? "min-w-fit flex-1" : "shrink-0",
              )}
            >
              <input
                type="radio"
                id={id}
                name={name}
                value={option.value}
                disabled={option.disabled}
                className="peer sr-only"
                {...(controlled
                  ? { checked, onChange: () => onValueChange?.(option.value) }
                  : {
                      defaultChecked: defaultValue === option.value,
                      onChange: onValueChange
                        ? () => onValueChange(option.value)
                        : undefined,
                    })}
              />
              <label
                htmlFor={id}
                data-slot="segmented-control-item"
                /* Tooltip only: the name comes from the text inside the label. */
                title={
                  iconOnly && typeof option.label === "string"
                    ? option.label
                    : undefined
                }
                className={cn(
                  "flex w-full items-center justify-center gap-1.5 whitespace-nowrap font-medium text-nav-item",
                  "transition-colors duration-fast",
                  /* Unselected only: hovering the selected segment would imply it
									   can be activated again. */
                  "peer-not-checked:hover:bg-neutral-soft-hover peer-not-checked:hover:text-nav-item-hover",
                  "peer-checked:shadow-1",
                  /* Ring on the label — the radio itself is sr-only. */
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border-focus",
                  /* forced-colors drops the tone; borrow the system selection. Without
                     forced-color-adjust: none the browser paints a Canvas backplate
                     behind the HighlightText words, and they vanish; the ring then needs
                     a system color of its own. */
                  "peer-checked:forced-colors:bg-[Highlight] peer-checked:forced-colors:text-[HighlightText] peer-checked:forced-colors:forced-color-adjust-none forced-colors:peer-focus-visible:outline-[CanvasText]",
                  "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
                  !disabled && !option.disabled && "cursor-pointer",
                  TONES[tone],
                  radii.segment,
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
