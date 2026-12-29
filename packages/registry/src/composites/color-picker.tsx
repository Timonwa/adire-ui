"use client";

import { useId, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { SwatchPicker, type Swatch } from "@/ui/base/swatch-picker";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import {
  FIELD_HEIGHT_CLASSES,
  FIELD_HELPER_CLASSES,
  FIELD_LABEL_CLASSES,
  FIELD_TEXT_CLASSES,
  type Size,
} from "@/lib/utils/scales";
import { useControllableState } from "@/lib/utils/state";

/** A value of `size`: the fields' height and text, and the swatches', from `xs` to `3xl`. */
export type ColorPickerSize = Size;

/** The words ColorPicker reads, so they can be in your app's language. */
export interface ColorPickerLabels {
  /** The native color picker's accessible name. */
  picker: string;
  /** The hex field's accessible name. */
  hex: string;
  /** The swatches' accessible name. */
  swatches: string;
}

/** The English words, which `labels` overrides one by one. */
export const DEFAULT_COLOR_PICKER_LABELS: ColorPickerLabels = {
  picker: "Pick a color",
  hex: "Hex code",
  swatches: "Swatches",
};

/* Square on the field ladder, so the picker lines up with the hex field beside it. */
const PICKER_SIZES: Record<ColorPickerSize, string> = {
  xs: "size-7",
  sm: "size-8",
  md: "size-10",
  lg: "size-11",
  xl: "size-12",
  "2xl": "size-14",
  "3xl": "size-16",
};

/* Reads a hex color typed with or without `#`, in three or six digits, as lowercase `#rrggbb`. */
function normalizeHexColor(text: string): string | null {
  const hex = text.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(hex))
    return `#${[...hex].map((digit) => digit + digit).join("")}`;
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  return null;
}

/** ColorPicker's props, plus every `<fieldset>` attribute. */
export interface ColorPickerProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange" | "defaultValue"
> {
  /** What the color is for, such as "Thread color". It's the fieldset's legend. */
  label: string;
  /** The color as `#rrggbb`, to control it, or `""` for none. Pair it with `onValueChange`. */
  value?: string;
  /**
   * The color at first, when you don't pass `value`.
   * @default ""
   */
  defaultValue?: string;
  /** Called with the new color as lowercase `#rrggbb`. */
  onValueChange?: (value: string) => void;
  /** Colors to pick in one press, shown under the fields. Each `color` is a hex code and also its key. */
  swatches?: readonly Omit<Swatch, "key">[];
  /** A hint under the fields. Screen readers read it with the group. */
  description?: ReactNode;
  /** An error message under the hint. It marks the hex field invalid. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Submits the color as `#rrggbb` with a form under this name, through a hidden input. */
  name?: string;
  /** Sets the fields' height and text, and the swatches' size. */
  size?: ColorPickerSize;
  /** The words ColorPicker reads, merged over `DEFAULT_COLOR_PICKER_LABELS`. */
  labels?: Partial<ColorPickerLabels>;
}

/**
 * A color field: the browser's own color picker, a hex field to type a code into, and
 * optional swatches to pick in one press. All three show the same color, and the value
 * is always lowercase `#rrggbb`, submitted through a hidden input.
 */
export function ColorPicker({
  label,
  value,
  defaultValue = "",
  onValueChange,
  swatches,
  description,
  error,
  name,
  size = "md",
  labels,
  disabled,
  className,
  "aria-describedby": consumerDescribedBy,
  ...props
}: ColorPickerProps) {
  const words = { ...DEFAULT_COLOR_PICKER_LABELS, ...labels };
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  /* `error={true}` marks the field invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const [color, setColor] = useControllableState(value, {
    defaultValue,
    onValueChange,
  });
  /* What's typed in the hex field, until blur or Enter commits it; null shows the color. */
  const [draft, setDraft] = useState<string | null>(null);
  const draftInvalid =
    draft !== null && draft.trim() !== "" && normalizeHexColor(draft) === null;

  const commit = (next: string) => {
    setDraft(null);
    if (next !== color) setColor(next);
  };

  const commitDraft = () => {
    if (draft === null) return;
    const parsed = normalizeHexColor(draft);
    /* Text that isn't a color goes back to the color, so the field never shows one it doesn't hold. */
    if (parsed) commit(parsed);
    else setDraft(null);
  };

  const keyed = swatches?.map((swatch) => ({
    ...swatch,
    key: normalizeHexColor(swatch.color) ?? swatch.color,
  }));
  const matching = keyed?.find((swatch) => swatch.key === color)?.key ?? "";

  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  return (
    <fieldset
      {...props}
      /* The fieldset holding the picker, the hex field and the swatches. It takes `className`. */
      data-slot="color-picker"
      disabled={disabled}
      aria-describedby={describedBy}
      className={cn("min-w-0", disabled && "opacity-70", className)}
    >
      <legend
        /* What the color is for. */
        data-slot="color-picker-label"
        className={cn(
          "mb-1.5 font-medium text-text",
          FIELD_LABEL_CLASSES[size],
        )}
      >
        {label}
      </legend>
      <div className="flex items-center gap-2">
        <input
          type="color"
          /* The browser's own color picker. */
          data-slot="color-picker-input"
          aria-label={words.picker}
          /* A native color input can't be empty, so black stands in until a color is chosen. */
          value={color || "#000000"}
          onChange={(event) => commit(event.target.value.toLowerCase())}
          className={cn(
            "shrink-0 cursor-pointer rounded-md border border-border-strong bg-field p-1",
            PICKER_SIZES[size],
          )}
        />
        <input
          type="text"
          /* The hex code, which the reader can type. */
          data-slot="color-picker-hex"
          aria-label={words.hex}
          aria-invalid={error || draftInvalid ? true : undefined}
          aria-describedby={describedBy}
          autoComplete="off"
          spellCheck={false}
          maxLength={7}
          placeholder="#000000"
          value={draft ?? color}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitDraft}
          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitDraft();
            }
          }}
          className={cn(
            "w-32 font-mono uppercase",
            "aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus:shadow-focus-danger",
            FIELD_HEIGHT_CLASSES[size],
            FIELD_TEXT_CLASSES[size],
          )}
        />
      </div>
      {keyed && keyed.length > 0 && (
        <div
          /* The swatches under the fields. */
          data-slot="color-picker-swatches"
          className="mt-3"
        >
          <SwatchPicker
            label={words.swatches}
            swatches={keyed}
            value={matching}
            onValueChange={(key) => {
              if (key) commit(key);
            }}
            size={size}
          />
        </div>
      )}
      {description && (
        <span
          id={descriptionId}
          /* The hint under the fields. */
          data-slot="color-picker-description"
          className={cn("mt-1.5 block text-muted", FIELD_HELPER_CLASSES[size])}
        >
          {description}
        </span>
      )}
      {errorText && (
        <span
          id={errorId}
          /* The error message under the hint. */
          data-slot="color-picker-error"
          className={cn(
            "mt-1.5 block text-danger-text",
            FIELD_HELPER_CLASSES[size],
          )}
        >
          {errorText}
        </span>
      )}
      {name !== undefined && (
        <input type="hidden" name={name} value={color} disabled={disabled} />
      )}
    </fieldset>
  );
}
