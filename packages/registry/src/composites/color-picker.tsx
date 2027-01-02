"use client";

import { useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { ColorInput } from "@/ui/base/color-input";
import { Input } from "@/ui/base/input";
import { SwatchPicker, type Swatch } from "@/ui/base/swatch-picker";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import {
  FIELD_LABEL_CLASSES,
  type FieldVariant,
  type Size,
  FIELD_LABEL,
  DISABLED_BOX,
} from "@/lib/utils/scales";
import { FieldMessages, type FieldMessageSlots } from "@/ui/base/field-shared";
import { useControllableState, useFormReset } from "@/lib/utils/state";

const MESSAGE_SLOTS: FieldMessageSlots = {
  description: {
    /* The description under the fields. */
    "data-slot": "color-picker-description",
  },
  error: {
    /* The error message under the description. */
    "data-slot": "color-picker-error",
  },
};

/** A value of `size`: the fields' height and text, and the swatches' size, from `xs` to `3xl`. */
export type ColorPickerSize = Size;
/** A value of `variant`: `outline` for a border, or `soft` for a tint with no border. */
export type ColorPickerVariant = FieldVariant;

/** ColorPicker's accessible names, so they can be in your app's language. Screen readers read them, and they aren't shown. */
export interface ColorPickerLabels {
  /** The accessible name of the square that opens the browser's color picker. */
  picker: string;
  /** The hex field's accessible name. */
  hex: string;
  /** The accessible name of the group of swatches. */
  swatches: string;
}

/** ColorPicker's English words, which `labels` replaces one by one. */
export const DEFAULT_COLOR_PICKER_LABELS: ColorPickerLabels = {
  picker: "Pick a color",
  hex: "Hex code",
  swatches: "Swatches",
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
  /** The color as lowercase `#rrggbb`, to control it, or `""` for none. Pair it with `onValueChange`. */
  value?: string;
  /**
   * The color at first as lowercase `#rrggbb`, when you don't pass `value`.
   * @default ""
   */
  defaultValue?: string;
  /** Called with the new color as lowercase `#rrggbb`. A typed code reports once the reader presses Enter or leaves the field. */
  onValueChange?: (value: string) => void;
  /** Colors to pick in one press, shown under the fields. Each has a `color`, as a hex code, and a `label` that names it, and can be `disabled`. */
  swatches?: readonly Omit<Swatch, "key">[];
  /** A description under the fields. Screen readers read it with the group. */
  description?: ReactNode;
  /** An error message under the description. It marks the hex field invalid. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Submits the color as `#rrggbb` with a form under this name, through a hidden input. With no color, it submits an empty string. */
  name?: string;
  /** Sets the fields' height and text, and the swatches' size. */
  size?: ColorPickerSize;
  /** How the two fields are painted: `outline` draws a border, and `soft` fills them with a tint and no border, which makes an empty field harder to spot. */
  variant?: ColorPickerVariant;
  /** The accessible names of the picker, the hex field, and the swatches, merged over `DEFAULT_COLOR_PICKER_LABELS`. */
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
  variant = "outline",
  labels,
  disabled,
  className,
  "aria-describedby": consumerDescribedBy,
  ...props
}: ColorPickerProps) {
  const words = { ...DEFAULT_COLOR_PICKER_LABELS, ...labels };
  const labelRef = useRef<HTMLLegendElement>(null);
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  /* `error={true}` marks the field invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const [color, setColor] = useControllableState(value, {
    defaultValue,
    onValueChange,
    resetWith: labelRef,
  });
  /* What's typed in the hex field, until blur or Enter commits it; null shows the color. */
  const [draft, setDraft] = useState<string | null>(null);
  useFormReset(labelRef, () => setDraft(null));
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
      /* The fieldset holding the picker, the hex field, and the swatches. It takes `className`. */
      data-slot="color-picker"
      disabled={disabled}
      aria-describedby={describedBy}
      className={cn("min-w-0", disabled && DISABLED_BOX, className)}
    >
      <legend
        ref={labelRef}
        /* What the color is for. */
        data-slot="color-picker-label"
        className={cn(FIELD_LABEL, FIELD_LABEL_CLASSES[size])}
      >
        {label}
      </legend>
      <div className="flex items-center gap-2">
        <ColorInput
          /* The browser's own color picker. */
          data-slot="color-picker-input"
          aria-label={words.picker}
          value={color}
          onValueChange={commit}
          size={size}
          variant={variant}
        />
        <Input
          /* The hex code, which the reader can type. */
          data-slot="color-picker-hex"
          aria-label={words.hex}
          aria-describedby={describedBy}
          aria-invalid={error || draftInvalid ? true : undefined}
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
          size={size}
          variant={variant}
          className="w-32 font-mono uppercase"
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
      <FieldMessages
        size={size}
        description={description}
        descriptionId={descriptionId}
        error={errorText}
        errorId={errorId}
        slots={MESSAGE_SLOTS}
      />
      {name !== undefined && (
        <input type="hidden" name={name} value={color} disabled={disabled} />
      )}
    </fieldset>
  );
}
