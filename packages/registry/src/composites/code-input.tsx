"use client";

import { useId, useRef } from "react";
import type {
  ChangeEvent,
  ClipboardEvent,
  ComponentProps,
  KeyboardEvent,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import {
  FIELD_LABEL_CLASSES,
  FIELD_VARIANT_CLASSES,
  type FieldVariant,
  type Size,
  FIELD_INVALID,
  FIELD_LABEL,
} from "@/lib/utils/scales";
import { FieldMessages, type FieldMessageSlots } from "@/ui/base/field-shared";
import { useControllableState } from "@/lib/utils/state";

const MESSAGE_SLOTS: FieldMessageSlots = {
  description: {
    /* The description under the boxes. */
    "data-slot": "code-input-description",
  },
  error: {
    /* The error message under the description. */
    "data-slot": "code-input-error",
  },
};

/** A value of `size`: each box's size and text, and the label's, from `xs` to `3xl`. */
export type CodeInputSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type CodeInputVariant = FieldVariant;
/** The values of `type`: which characters the boxes take. */
export const CODE_INPUT_TYPES = ["numeric", "alphanumeric"] as const;
/** A value of `type`: `numeric` for digits alone, `alphanumeric` for letters and digits. */
export type CodeInputType = (typeof CODE_INPUT_TYPES)[number];

/** The boxes' accessible names. */
export interface CodeInputLabels {
  /** Names one box by its place, such as "Character 2 of 6". */
  character: (position: number, length: number) => string;
}

/** The English box names, which `labels` overrides. */
export const DEFAULT_CODE_INPUT_LABELS: CodeInputLabels = {
  character: (position, length) => `Character ${position} of ${length}`,
};

/* Square boxes on the field height ladder, so a code lines up with a field beside it. */
const BOX_SIZES: Record<CodeInputSize, string> = {
  xs: "size-7 text-xs",
  sm: "size-8 text-sm",
  md: "size-10 text-base",
  lg: "size-11 text-lg",
  xl: "size-12 text-xl",
  "2xl": "size-14 text-2xl",
  "3xl": "size-16 text-3xl",
};

const ALLOWED: Record<CodeInputType, RegExp> = {
  numeric: /[0-9]/,
  alphanumeric: /[0-9a-z]/i,
};

/** CodeInput's props, plus every `<div>` attribute, which lands on the group. */
export interface CodeInputProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  /** The name of the whole group, shown above the boxes, such as "Verification code". */
  label: string;
  /** Hides `label` from view but keeps it as the group's name. */
  hideLabel?: boolean;
  /** How many boxes there are, one for each character. */
  length?: number;
  /** Which characters the boxes take: digits, or letters and digits. Any other is dropped as it's typed or pasted. */
  type?: CodeInputType;
  /** The code, to control the boxes. Pair it with `onValueChange`. */
  value?: string;
  /** The code shown at first, when you don't pass `value`. */
  defaultValue?: string;
  /** Called with the code so far each time it changes, whether or not you pass `value`. */
  onValueChange?: (value: string) => void;
  /** Called with the whole code when every box is filled, and again if the reader changes a character after that. Use it to check the code without a button. */
  onComplete?: (value: string) => void;
  /** Submits the code with a form under this name, through a hidden input. */
  name?: string;
  /** Shows each character as a dot, for a PIN. */
  mask?: boolean;
  /** A description under the boxes. Screen readers read it on entering the group. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` and the danger border on every box. Pass `true` to mark them invalid with no message. */
  error?: ReactNode;
  /** Sets each box's size and text, and the label's. */
  size?: CodeInputSize;
  /** How each box is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot. */
  variant?: CodeInputVariant;
  /** Turns off every box, and leaves the code out of the form. */
  disabled?: boolean;
  /** Focuses the first box when the boxes first render, for a screen that asks for the code alone. */
  autoFocus?: boolean;
  /** The boxes' accessible names, to change or translate. Without it, they're the English in `DEFAULT_CODE_INPUT_LABELS`. */
  labels?: Partial<CodeInputLabels>;
}

/**
 * A row of boxes for a one-time code, one character each. Typing moves to the next box,
 * Backspace to the one before, and a pasted or autofilled code spreads across them all.
 * The first box asks the browser for the code from a text message, and the whole code
 * submits through a hidden input.
 */
export function CodeInput({
  label,
  hideLabel = false,
  length = 6,
  type = "numeric",
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  name,
  mask = false,
  description,
  error,
  size = "md",
  variant = "outline",
  disabled = false,
  autoFocus = false,
  labels,
  className,
  "aria-describedby": consumerDescribedBy,
  ...props
}: CodeInputProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  /* `error={true}` marks the boxes invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const words = { ...DEFAULT_CODE_INPUT_LABELS, ...labels };
  const boxesRef = useRef<HTMLDivElement>(null);
  /* The box this component is moving focus to, which may be past the code's end until
     the typed character renders, so the no-gaps rule lets it through. */
  const movingToRef = useRef<number | null>(null);
  const [codeRaw, setCode] = useControllableState(value, {
    defaultValue,
    onValueChange,
    resetWith: boxesRef,
  });
  const allowed = ALLOWED[type];
  const keep = (text: string) =>
    Array.from(text)
      .filter((char) => allowed.test(char))
      .join("");
  const code = keep(codeRaw).slice(0, length);

  const focusBox = (index: number) => {
    const boxes = boxesRef.current?.querySelectorAll<HTMLInputElement>("input");
    const target = Math.max(0, Math.min(index, length - 1));
    movingToRef.current = target;
    boxes?.[target]?.focus();
    movingToRef.current = null;
  };

  const update = (next: string) => {
    const trimmed = next.slice(0, length);
    if (trimmed === code) return;
    setCode(trimmed);
    if (trimmed.length === length) onComplete?.(trimmed);
  };

  /* Writes characters from box `index` on, so a paste or an autofill fills the rest. */
  const writeFrom = (index: number, text: string) => {
    const chars = keep(text);
    if (!chars) return;
    const next = (
      code.slice(0, index) +
      chars +
      code.slice(index + chars.length)
    ).slice(0, length);
    update(next);
    focusBox(index + chars.length);
  };

  const handleChange = (
    index: number,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const typed = event.target.value;
    /* The box held one character; what's new is whatever isn't it. */
    const old = code[index] ?? "";
    const added = typed.startsWith(old) ? typed.slice(old.length) : typed;
    writeFrom(index, added || typed);
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      /* An empty box clears the one before, so Backspace walks back through the code. */
      const at = code[index] === undefined ? index - 1 : index;
      if (at < 0) return;
      update(code.slice(0, at) + code.slice(at + 1));
      focusBox(at);
    } else if (event.key === "Delete") {
      event.preventDefault();
      update(code.slice(0, index) + code.slice(index + 1));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(Math.min(index + 1, code.length));
    } else if (event.key === "Home") {
      event.preventDefault();
      focusBox(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusBox(code.length);
    }
  };

  const handlePaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
    writeFrom(index, event.clipboardData.getData("text"));
  };

  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-disabled={disabled || undefined}
      /* The group around the label, the boxes, and the lines under them. It takes `className`. */
      data-slot="code-input"
      className={cn("flex flex-col", className)}
      {...props}
    >
      <span
        id={labelId}
        /* The group's name above the boxes. */
        data-slot="code-input-label"
        className={cn(
          hideLabel ? "sr-only" : cn(FIELD_LABEL, FIELD_LABEL_CLASSES[size]),
          disabled && "opacity-50",
        )}
      >
        {label}
      </span>
      <div
        ref={boxesRef}
        /* Codes read left to right in every language, so the boxes don't mirror. */
        dir="ltr"
        /* The row of boxes. */
        data-slot="code-input-boxes"
        className="flex gap-2 self-start"
      >
        {Array.from({ length }, (_, index) => {
          const char = code[index] ?? "";
          return (
            <input
              key={index}
              /* One box, one character. */
              data-slot="code-input-box"
              type={mask ? "password" : "text"}
              inputMode={type === "numeric" ? "numeric" : "text"}
              /* Only the first box asks for a code from a text message; the browser fills it all there. */
              autoComplete={index === 0 ? "one-time-code" : "off"}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              autoFocus={autoFocus && index === 0}
              aria-label={words.character(index + 1, length)}
              aria-invalid={error ? true : undefined}
              disabled={disabled}
              value={char}
              /* Past the first empty box, focus goes back to it, so the code has no gaps. */
              onFocus={(event) => {
                if (index > code.length && movingToRef.current !== index)
                  focusBox(code.length);
                else event.currentTarget.select();
              }}
              onChange={(event) => handleChange(index, event)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={(event) => handlePaste(index, event)}
              className={cn(
                "px-0 text-center font-medium tabular-nums",
                FIELD_VARIANT_CLASSES[variant],
                FIELD_INVALID,
                BOX_SIZES[size],
              )}
            />
          );
        })}
      </div>
      <FieldMessages
        size={size}
        description={description}
        descriptionId={descriptionId}
        error={errorText}
        errorId={errorId}
        slots={MESSAGE_SLOTS}
      />
      {name !== undefined && (
        <input type="hidden" name={name} value={code} disabled={disabled} />
      )}
    </div>
  );
}
