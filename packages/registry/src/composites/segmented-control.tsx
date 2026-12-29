import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { Radius, Size, Tone } from "@/lib/utils/scales";

/** A value of `tone`: the color of the selected option's text. */
export type SegmentedControlTone = Tone;
/** A value of `size`: each option's height, padding, text and icon size, from `xs` to `3xl`. */
export type SegmentedControlSize = Size;
/** A value of `radius`: the corners of the track, from `none` to `full`. */
export type SegmentedControlRadius = Radius;

/* Local: peer-checked: variants again. The selected segment sits raised on the track,
   and the tone colors its text. */
const TONES: Record<SegmentedControlTone, string> = {
  primary: "peer-checked:text-accent-text",
  secondary: "peer-checked:text-secondary-text",
  neutral: "peer-checked:text-heading",
  success: "peer-checked:text-success-text",
  warning: "peer-checked:text-warning-text",
  danger: "peer-checked:text-danger-text",
  info: "peer-checked:text-info-text",
};

const SIZES: Record<
  SegmentedControlSize,
  { segment: string; icon: string; legend: string; pad: string }
> = {
  xs: {
    segment: "h-6 px-2 text-xs",
    icon: "[&_svg]:size-3",
    legend: "text-xs",
    pad: "p-1",
  },
  sm: {
    segment: "h-7 px-2.5 text-xs",
    icon: "[&_svg]:size-3.5",
    legend: "text-xs",
    pad: "p-1",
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
  /** The options, in order, each with a `value` and a `label`. */
  options: SegmentedControlOption[];
  /**
   * The `name` of every radio inside. It groups them for the arrow keys, and a form
   * submits the chosen value under it. Use a different `name` for each control on a page.
   */
  name: string;
  /** The option chosen at first, when you don't keep the value yourself. It works with no JavaScript. */
  defaultValue?: string;
  /** The chosen option's value, when you keep it yourself. Pair it with `onValueChange`. */
  value?: string;
  /** Called with the option's `value` when the reader chooses one. */
  onValueChange?: (value: string) => void;
  /** The color of the selected option's text. */
  tone?: SegmentedControlTone;
  /** Sets each option's height, padding, text size and icon size together. */
  size?: SegmentedControlSize;
  /** Sets the track's corners. The selected option's corners sit one step tighter, so the two curves nest. */
  radius?: SegmentedControlRadius;
  /** Stretches the track to fill its container and shares the width between the options. */
  fullWidth?: boolean;
  /** Disables every option, through the native `disabled` attribute on the `<fieldset>`. */
  disabled?: boolean;
}

/**
 * A row of options where the reader picks one, such as a sort order or a view. It's a
 * `<fieldset>` of native radios, so the arrow keys move between options and a form
 * submits the choice. Uncontrolled, it needs no client JavaScript.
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
      /* The `<fieldset>` around the whole control. */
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
        /* The `<legend>` that names the group. */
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
        /* The track that holds the options. */
        data-slot="segmented-control-track"
        className={cn(
          "inline-flex gap-0.5 bg-neutral-soft",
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
                /* One option: the label that draws it, with its radio hidden beside it. */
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
                  "peer-checked:bg-surface-raised peer-checked:shadow-1",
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
