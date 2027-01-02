"use client";

import { useRef, useState } from "react";
import type {
  ComponentProps,
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
} from "react";
import { useMergedRefs } from "@/lib/utils/refs";
import { IconButton } from "@/ui/base/icon-button";
import { InputGroup } from "@/ui/composites/input-group";
import {
  addDecimals,
  clampNumber,
  formatNumberWithLocale,
  parseStringToNumber,
} from "@/lib/utils/number";
import type { FieldVariant, Size } from "@/lib/utils/scales";
import { useControllableState, useFormReset } from "@/lib/utils/state";

/** A value of `size`: the field's height, padding, and text size, and the step buttons' with them, from `xs` to `3xl`. */
export type NumberInputSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type NumberInputVariant = FieldVariant;

/** The step buttons' accessible names. */
export interface NumberInputLabels {
  /** The button that adds one `step`. */
  increment: string;
  /** The button that takes away one `step`. */
  decrement: string;
}

/** The English step-button names, which `labels` overrides one by one. */
export const DEFAULT_NUMBER_INPUT_LABELS: NumberInputLabels = {
  increment: "Increase",
  decrement: "Decrease",
};

/** The props NumberInput takes besides its name, plus every `<input>` attribute it doesn't replace. */
export interface NumberInputBaseProps extends Omit<
  ComponentProps<"input">,
  | "size"
  | "aria-label"
  | "type"
  | "value"
  | "defaultValue"
  | "onChange"
  | "min"
  | "max"
  | "step"
> {
  /** The number, to control the field, or `null` for an empty one. Pair it with `onValueChange`. */
  value?: number | null;
  /** The number shown at first, when you don't pass `value`. `null` starts the field empty. */
  defaultValue?: number | null;
  /** Called with the new number, or `null` when the reader empties the field. Typing reports when the reader leaves the field or presses Enter. The step buttons and keys report at once. */
  onValueChange?: (value: number | null) => void;
  /** The lowest number allowed. A typed number below it becomes this one when the reader leaves the field. */
  min?: number;
  /** The highest number allowed. A typed number above it becomes this one when the reader leaves the field. */
  max?: number;
  /** How much the step buttons and the up and down arrows change the number. It doesn't limit what can be typed. */
  step?: number;
  /**
   * How much Page Up and Page Down change the number.
   * @default 10 times `step`
   */
  largeStep?: number;
  /** The BCP 47 locale to show and read the number in, such as `"de-DE"`, where `1.500,5` is fifteen hundred and a half. Pass one wherever your app knows it: without it, the number shows in the locale of whatever renders it, which can differ between the server and the browser. */
  locale?: string;
  /** How to show the number: any option `Intl.NumberFormat` takes, such as `{ style: "currency", currency: "NGN" }`, `{ style: "percent" }`, `{ style: "unit", unit: "meter" }`, or `{ maximumFractionDigits: 2 }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** A short note at the end of the label's row, such as "Optional". Screen readers read it as part of the field's description, never its name. It needs a `label`. */
  hint?: ReactNode;
  /** A description under the field. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the field and turns the border to the danger color. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Sets the field's height, padding, and text size, and the step buttons' with them. */
  size?: NumberInputSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot. */
  variant?: NumberInputVariant;
  /** Hides the step buttons, for a field changed by typing and the arrow keys alone. */
  hideStepButtons?: boolean;
  /** The step buttons' accessible names, to change or translate. Any you leave out keep the English in `DEFAULT_NUMBER_INPUT_LABELS`. */
  labels?: Partial<NumberInputLabels>;
}

/**
 * NumberInput's props. Pass a visible `label`, an `aria-label`, or an `id` that your own Label points at. The type
 * refuses a field with none of them, so every field has an accessible name.
 */
export type NumberInputProps = NumberInputBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label": string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
      }
  );

function StepIcon({ plus }: { plus: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d={plus ? "M5 12h14M12 5v14" : "M5 12h14"} />
    </svg>
  );
}

/**
 * A field for one number, with buttons that step it down and up. It shows the number in
 * the reader's locale, reads what they type in it, keeps it between `min` and `max`, and
 * submits the plain number through a hidden input. The arrow keys step it, as the ARIA
 * spinbutton pattern asks.
 */
export function NumberInput({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  largeStep,
  locale,
  formatOptions,
  size = "md",
  variant = "outline",
  hideStepButtons = false,
  labels,
  name,
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  ref,
  ...props
}: NumberInputProps) {
  const fieldRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(fieldRef, ref);
  const words = { ...DEFAULT_NUMBER_INPUT_LABELS, ...labels };
  const [number, setNumber] = useControllableState<number | null>(value, {
    defaultValue,
    onValueChange,
    resetWith: fieldRef,
  });
  /* What the reader is typing, until blur or Enter commits it; null shows the number. */
  const [draft, setDraft] = useState<string | null>(null);
  useFormReset(fieldRef, () => setDraft(null));

  const bounds = { min, max };
  const format = (n: number | null) =>
    formatNumberWithLocale(n, { locale, ...formatOptions });
  /* A percent shows 0.5 as "50%", so what's typed is read back in hundredths. */
  const scale = formatOptions?.style === "percent" ? 100 : 1;
  const parse = (text: string) => {
    const parsed = parseStringToNumber(text, { locale });
    return parsed === null ? null : parsed / scale;
  };
  /* The number the field holds right now, typed or committed, so the hidden input and
     the steps never lag a keystroke behind. */
  const typed = draft === null ? number : parse(draft);
  const current = typed === null ? null : clampNumber(typed, bounds);

  const commit = (next: number | null) => {
    setDraft(null);
    const kept = next === null ? null : clampNumber(next, bounds);
    if (kept !== number) setNumber(kept);
  };

  const stepBy = (delta: number) => {
    /* From empty, the first step lands on the nearest number allowed to zero. */
    const from = current ?? clampNumber(0, bounds);
    commit(current === null ? from : addDecimals(from, delta));
  };

  const big = largeStep ?? step * 10;
  const canChange = !disabled && !readOnly;
  const atMin = min !== undefined && current !== null && current <= min;
  const atMax = max !== undefined && current !== null && current >= max;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !canChange) return;
    const moves: Record<string, () => void> = {
      ArrowUp: () => stepBy(step),
      ArrowDown: () => stepBy(-step),
      PageUp: () => stepBy(big),
      PageDown: () => stepBy(-big),
    };
    if (min !== undefined) moves.Home = () => commit(min);
    if (max !== undefined) moves.End = () => commit(max);
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      move();
    } else if (event.key === "Enter" && draft !== null) {
      /* No preventDefault: Enter still submits the form, with the hidden input already current. */
      commit(parse(draft));
    }
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    onBlur?.(event);
    if (draft !== null) commit(parse(draft));
  };

  /* Keeps focus in the field, so a screen reader stays on the value it's changing. */
  const keepFocus = (event: MouseEvent<HTMLButtonElement>) =>
    event.preventDefault();

  const stepButton = (plus: boolean) => (
    <IconButton
      label={plus ? words.increment : words.decrement}
      variant="ghost"
      tone="neutral"
      size={size}
      /* One Tab stop: the arrow keys step the field, so the buttons are for pointers. */
      tabIndex={-1}
      disabled={!canChange || (plus ? atMax : atMin)}
      onMouseDown={keepFocus}
      onClick={() => stepBy(plus ? step : -step)}
    >
      <StepIcon plus={plus} />
    </IconButton>
  );

  return (
    <>
      <InputGroup
        {...props}
        ref={mergedRef}
        /* The input. The label, the frame, and the parts around it keep InputGroup's slots. */
        data-slot="number-input"
        type="text"
        role="spinbutton"
        inputMode="decimal"
        autoComplete="off"
        size={size}
        variant={variant}
        disabled={disabled}
        readOnly={readOnly}
        value={draft ?? format(number)}
        aria-valuenow={current ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={current === null ? undefined : format(current)}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        start={hideStepButtons ? undefined : stepButton(false)}
        end={hideStepButtons ? undefined : stepButton(true)}
      />
      {name !== undefined && (
        <input
          type="hidden"
          name={name}
          value={current ?? ""}
          disabled={disabled}
        />
      )}
    </>
  );
}
