"use client";

import {
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from "react";
import { useMergedRefs } from "@/lib/utils/refs";
import { cn } from "@/lib/utils/cn";
import { isRightToLeft } from "@/lib/utils/dom";
import {
  FOCUS_RING,
  SWATCHES,
  TARGET_FLOOR,
  SWATCH_COLORS,
  type Size,
  type SwatchKey,
  type SwatchColor,
} from "@/lib/utils/scales";
import { useControllableState } from "@/lib/utils/state";

/** A value of `size`: the swatch's diameter, from `xs` to `3xl`. */
export type SwatchSize = Size;

/* The palette is a scale, not this component's own: an app storing a pick needs
   the keys without pulling a client component into its server graph. */
export { SWATCHES, SWATCH_COLORS };
export type { SwatchKey, SwatchColor };

/** One color in the picker, for `swatches`. */
export interface Swatch<Key extends string = string> {
  /** What `onValueChange` reports and a form submits for this swatch. Unique within the list. */
  key: Key;
  /** Any CSS color, such as `"#1f3a93"` or `"var(--color-tint-7)"`. */
  color: string;
  /** The swatch's accessible name, such as "Indigo". It isn't shown. */
  label: string;
  /** Keeps the swatch in the row but stops it being picked; the arrow keys step over it. */
  disabled?: boolean;
}

/* Dot size plus padding; TARGET_FLOOR keeps the hit area at 24px (WCAG 2.5.8) where
   density shrinks the box below it. */
const SIZES: Record<SwatchSize, string> = {
  xs: "size-4 p-1",
  sm: "size-5 p-0.5",
  md: "size-6 p-0.5",
  lg: "size-7",
  xl: "size-8",
  "2xl": "size-10",
  "3xl": "size-12",
};

/** SwatchPicker's props. Every other `<div>` prop passes through to the group. */
export interface SwatchPickerProps<Key extends string = SwatchKey> extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  /** Names the group for screen readers, such as "Pattern color". It isn't shown. */
  label: string;
  /**
   * The colors to pick from, in order.
   * @default SWATCHES
   */
  swatches?: readonly Swatch<Key>[];
  /** The chosen swatch's key, such as `"teal"`, or `""` for none. Pass it with `onValueChange` to control the picker. */
  value?: Key | "";
  /**
   * The swatch chosen at first when `value` isn't passed.
   * @default ""
   */
  defaultValue?: Key | "";
  /** Called with the key of the swatch the reader picks, or `""` when they press the chosen swatch again to clear it. */
  onValueChange?: (value: Key | "") => void;
  /** Sets each swatch's diameter. The hit area stays at least 24px at every size. */
  size?: SwatchSize;
  /** Lays the swatches out in this many columns, and the up and down arrow keys move by a row. Without it, the swatches wrap in a row. */
  columns?: number;
  /** Stops every swatch being picked, and leaves the value out of a form. */
  disabled?: boolean;
  /** Returns a swatch's accessible name from its `label`. Use it to translate the names or say what each color means in your app. */
  getSwatchLabel?: (label: string) => string;
  /** Submits the chosen key with a form under this name, through a hidden input. */
  name?: string;
}

/**
 * A set of color swatches for picking one decorative color, such as a label's color. It
 * reports a key, which reads plainly in a database and survives a change of theme; paint a
 * stored key with `SWATCH_COLORS[key]`. Pressing the chosen swatch again clears it. The
 * swatches are one Tab stop, and the arrow keys move between them.
 */
export function SwatchPicker<Key extends string = SwatchKey>({
  label,
  swatches,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  size = "md",
  columns,
  disabled = false,
  getSwatchLabel,
  name,
  className,
  style,
  ref,
  ...props
}: SwatchPickerProps<Key>) {
  const groupRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(groupRef, ref);
  /* Without `swatches`, Key stays SwatchKey, so the default palette matches it. */
  const items = swatches ?? (SWATCHES as unknown as readonly Swatch<Key>[]);
  const [value, setValue] = useControllableState<Key | "">(valueProp, {
    defaultValue,
    onValueChange,
    resetWith: groupRef,
  });
  /* The swatch focused last, so Tab returns to it; until one is, the chosen one. */
  const [focusedKey, setFocusedKey] = useState<Key | null>(null);

  const enabled = items.filter((swatch) => !disabled && !swatch.disabled);
  const tabStop =
    enabled.find((swatch) => swatch.key === focusedKey)?.key ??
    enabled.find((swatch) => swatch.key === value)?.key ??
    enabled[0]?.key;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const reversed = isRightToLeft(event.currentTarget);
    const step =
      event.key === "ArrowRight"
        ? reversed
          ? -1
          : 1
        : event.key === "ArrowLeft"
          ? reversed
            ? 1
            : -1
          : event.key === "ArrowDown"
            ? (columns ?? 1)
            : event.key === "ArrowUp"
              ? -(columns ?? 1)
              : 0;
    if (step === 0 && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();

    /* Read from the DOM so the order matches the screen; disabled swatches stay in the
       list, so a step by a row lands in the same column. */
    const buttons = Array.from(
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
        '[data-slot="swatch-picker-item"]',
      ) ?? [],
    );
    const isOpen = (button: HTMLButtonElement | undefined) =>
      button !== undefined && !button.disabled;
    const from = buttons.indexOf(event.currentTarget);
    let target: HTMLButtonElement | undefined;
    if (event.key === "Home") target = buttons.find(isOpen);
    else if (event.key === "End") target = [...buttons].reverse().find(isOpen);
    else if (Math.abs(step) === 1) {
      /* One step wraps at either end, as a toolbar's arrows do. */
      for (let offset = 1; offset <= buttons.length; offset += 1) {
        const candidate =
          buttons[
            (from + step * offset + buttons.length * offset) % buttons.length
          ];
        if (isOpen(candidate)) {
          target = candidate;
          break;
        }
      }
    } else {
      /* A row step stops at the first or last row rather than wrapping. */
      for (
        let index = from + step;
        index >= 0 && index < buttons.length;
        index += step
      ) {
        if (isOpen(buttons[index])) {
          target = buttons[index];
          break;
        }
      }
    }
    target?.focus();
  };

  return (
    <div
      ref={mergedRef}
      /* The group holding every swatch. */
      data-slot="swatch-picker"
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cn(
        columns === undefined
          ? "flex flex-wrap items-center gap-2"
          : "grid w-fit place-items-center gap-2",
        className,
      )}
      style={
        columns === undefined
          ? style
          : { gridTemplateColumns: `repeat(${columns}, max-content)`, ...style }
      }
      {...props}
    >
      {name !== undefined && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}
      {items.map((swatch) => {
        const selected = value === swatch.key;
        const isDisabled = disabled || swatch.disabled === true;
        return (
          <button
            /* Each swatch, a toggle button painted with its color. */
            data-slot="swatch-picker-item"
            key={swatch.key}
            type="button"
            aria-pressed={selected}
            aria-label={getSwatchLabel?.(swatch.label) ?? swatch.label}
            disabled={isDisabled}
            tabIndex={swatch.key === tabStop ? 0 : -1}
            onFocus={() => setFocusedKey(swatch.key)}
            onKeyDown={onKeyDown}
            onClick={() => setValue(selected ? "" : swatch.key)}
            style={{ backgroundColor: swatch.color }}
            className={cn(
              /* ring-inset gives light swatches a detectable boundary —
							   the lightest tint alone is ~2.4:1 on a light background. */
              "box-content rounded-full ring-1 ring-border-strong ring-inset transition-[box-shadow,transform] duration-fast",
              SIZES[size],
              TARGET_FLOOR,
              FOCUS_RING,
              /* The color is the content, so forced colors keeps it; the rings and the
                 focus outline take system colors to stay visible on any contrast theme. */
              "forced-color-adjust-none forced-colors:ring-[CanvasText] forced-colors:ring-offset-[Canvas] forced-colors:focus-visible:outline-[Highlight]",
              "disabled:cursor-not-allowed disabled:opacity-50",
              selected
                ? "ring-2 ring-border-focus ring-offset-2 ring-offset-bg"
                : "enabled:hover:scale-110",
            )}
          />
        );
      })}
    </div>
  );
}
