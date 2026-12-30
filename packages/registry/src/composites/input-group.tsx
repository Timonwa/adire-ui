"use client";

import { createContext, use, useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import {
  FIELD_FRAME_VARIANT_CLASSES,
  FIELD_HEIGHT_CLASSES,
  FIELD_HELPER_CLASSES,
  FIELD_LABEL_CLASSES,
  FIELD_TEXT_CLASSES,
  FOCUS_RING_INSET,
  type FieldVariant,
  type Size,
} from "@/lib/utils/scales";
import { Select, type SelectProps } from "@/ui/composites/select";

/** A value of `size`: the frame's height and the text size together, on Input's steps from `xs` to `3xl`. */
export type InputGroupSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with a line along the bottom. */
export type InputGroupVariant = FieldVariant;

/* Padding for a text addon and for the select, on the same ladder as the input's. */
const ADDON_PADDING: Record<InputGroupSize, { text: string; select: string }> =
  {
    xs: { text: "px-2 text-xs", select: "ps-2 pe-6 text-xs" },
    sm: { text: "px-2.5 text-sm", select: "ps-2.5 pe-7 text-sm" },
    md: { text: "px-3 text-sm", select: "ps-3 pe-8 text-sm" },
    lg: { text: "px-3 text-base", select: "ps-3 pe-8 text-base" },
    xl: { text: "px-3.5 text-base", select: "ps-3.5 pe-9 text-base" },
    "2xl": { text: "px-4 text-lg", select: "ps-4 pe-10 text-lg" },
    "3xl": { text: "px-5 text-xl", select: "ps-5 pe-11 text-xl" },
  };

/* The frame owns the chrome, so the controls inside drop the forms layer's border, ring
   and background. outline-hidden, not outline-none: it still shows in forced colors. */
const BARE_CONTROL =
  "rounded-none border-0 bg-transparent shadow-none hover:border-0 focus:border-0 focus:shadow-none focus:ring-0 focus:outline-hidden";

interface InputGroupContextValue {
  size: InputGroupSize;
  describedBy: string | undefined;
  invalid: boolean;
  disabled: boolean | undefined;
}

const InputGroupContext = createContext<InputGroupContextValue>({
  size: "md",
  describedBy: undefined,
  invalid: false,
  disabled: undefined,
});

/** The props InputGroup takes besides its name, plus every `<input>` attribute except `size`, which reach the input. */
export interface InputGroupBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "aria-label"
> {
  /** A hint under the frame. Screen readers read it with the input and with a select inside, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the hint. It sets `aria-invalid` on the input and a select inside, and the danger border on the frame. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Sets the frame's height and the text size together, on the same steps as Input. */
  size?: InputGroupSize;
  /** How the frame is painted: `outline` draws its border, and `soft` fills it with a tint and keeps a line along its bottom edge. */
  variant?: InputGroupVariant;
  /** What sits before the input, inside the frame: text through `InputGroupText`, an `InputGroupSelect`, a Button or an IconButton. */
  start?: ReactNode;
  /** What sits after the input, inside the frame, taking the same parts as `start`. */
  end?: ReactNode;
  /** Fills each addon with a subtle background, so it reads as a box joined to the input rather than part of it. */
  attached?: boolean;
}

/**
 * InputGroup's props. Pass a visible `label` or an `aria-label`: the type refuses a
 * field with neither, so the input always has an accessible name.
 */
export type InputGroupProps = InputGroupBaseProps &
  (
    | {
        /** The visible label above the frame, which names the input. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The input's accessible name when the field has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the frame, which names the input. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The input's accessible name when the field has no visible label. */
        "aria-label": string;
      }
  );

/**
 * One frame holding an input and the parts that belong to it, such as an amount and its
 * currency, a phone number and its dial code, or a field and its copy button. The frame
 * draws the border and focus ring; the input and the parts inside stay real controls.
 */
export function InputGroup({
  label,
  description,
  error,
  size = "md",
  variant = "outline",
  start,
  end,
  attached = false,
  className,
  id,
  disabled,
  required,
  "aria-describedby": consumerDescribedBy,
  ...props
}: InputGroupProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  /* `error={true}` marks the input invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const hasHelper = Boolean(errorText || description);
  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );
  const addonClasses = cn(
    /* Stretched, so a Button or a select inside fills the frame's height. */
    "flex shrink-0 items-stretch text-muted [&>*]:rounded-none",
    attached && "bg-bg-subtle",
  );

  const field = (
    <InputGroupContext
      value={{ size, describedBy, invalid: Boolean(error), disabled }}
    >
      <span
        /* The frame holding the input and its addons, which draws the border and focus ring. */
        data-slot="input-group-frame"
        className={cn(
          "flex w-full items-stretch overflow-hidden rounded-md border border-border-strong bg-field transition-colors",
          "focus-within:border-border-focus focus-within:ring-3 focus-within:ring-accent-soft",
          FIELD_FRAME_VARIANT_CLASSES[variant],
          /* From the attribute, so a form library that sets only aria-invalid gets the look. */
          "has-aria-invalid:border-danger has-aria-invalid:focus-within:border-danger has-aria-invalid:focus-within:ring-danger-soft",
          /* On the frame, not the wrapper, so a group with no label dims too. */
          disabled && "opacity-70",
        )}
      >
        {start && (
          <span
            /* What sits before the input, divided from it by a rule. */
            data-slot="input-group-start"
            className={cn(addonClasses, "border-e border-border-strong")}
          >
            {start}
          </span>
        )}
        <input
          /* The input, which takes `className`. */
          data-slot="input-group"
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            FIELD_HEIGHT_CLASSES[size],
            BARE_CONTROL,
            /* The frame already dims when disabled; the forms layer's dim on the input would fade it twice. */
            "min-w-0 flex-1 disabled:opacity-100",
            FIELD_TEXT_CLASSES[size],
            className,
          )}
          {...props}
        />
        {end && (
          <span
            /* What sits after the input, divided from it by a rule. */
            data-slot="input-group-end"
            className={cn(addonClasses, "border-s border-border-strong")}
          >
            {end}
          </span>
        )}
      </span>
    </InputGroupContext>
  );

  if (!label && !hasHelper) return field;

  return (
    <span className="block">
      {label && (
        <label
          htmlFor={inputId}
          /* The visible label above the frame. */
          data-slot="input-group-label"
          className={cn(
            "mb-1.5 block font-medium text-text",
            disabled && "opacity-70",
            FIELD_LABEL_CLASSES[size],
          )}
        >
          {label}
          {required && (
            <span aria-hidden="true" className="text-danger">
              {" *"}
            </span>
          )}
        </label>
      )}
      {field}
      {description && (
        <span
          id={descriptionId}
          /* The hint under the frame. */
          data-slot="input-group-description"
          className={cn("mt-1.5 block text-muted", FIELD_HELPER_CLASSES[size])}
        >
          {description}
        </span>
      )}
      {errorText && (
        <span
          id={errorId}
          /* The error message under the hint. */
          data-slot="input-group-error"
          /* Described, not live: a live error can be read twice, so the app moves focus on submit. */
          className={cn(
            "mt-1.5 block text-danger-text",
            FIELD_HELPER_CLASSES[size],
          )}
        >
          {errorText}
        </span>
      )}
    </span>
  );
}

/** InputGroupText's props, plus a `<span>`'s attributes. */
export type InputGroupTextProps = ComponentProps<"span">;

/** Text inside the frame, before or after the input, such as a currency sign, a unit or `https://`. Screen readers read it with the label, so repeat it there when it matters. */
export function InputGroupText({ className, ...props }: InputGroupTextProps) {
  const { size } = use(InputGroupContext);
  return (
    <span
      /* Text inside the frame, such as a unit or a prefix. */
      data-slot="input-group-text"
      className={cn(
        "flex items-center whitespace-nowrap",
        ADDON_PADDING[size].text,
        className,
      )}
      {...props}
    />
  );
}

/** InputGroupSelect's props: Select's, except the size, variant, description and error, which come from the InputGroup around it. */
export type InputGroupSelectProps = Omit<
  SelectProps,
  "size" | "variant" | "label" | "description" | "error"
> & {
  /** The select's accessible name, such as "Currency". The group's visible label names only the input. */
  "aria-label": string;
};

/** Adire UI's Select, bare inside the frame, for a choice that goes with the input, such as a currency or a dial code. */
export function InputGroupSelect({
  className,
  disabled,
  ...props
}: InputGroupSelectProps) {
  const group = use(InputGroupContext);
  return (
    <Select
      /* Its list sits in the top layer, so the frame's overflow can't clip it. */
      {...props}
      size={group.size}
      disabled={disabled ?? group.disabled}
      aria-invalid={group.invalid || undefined}
      aria-describedby={group.describedBy}
      className={cn(
        FIELD_HEIGHT_CLASSES[group.size],
        BARE_CONTROL,
        /* The frame shows focus for the group, so the select also rings itself when the
           keyboard reaches it: otherwise only the caret's absence says focus moved. */
        FOCUS_RING_INSET,
        /* The frame already dims when disabled; a second dim would fade it twice. */
        "text-text focus-visible:outline-solid disabled:opacity-100",
        ADDON_PADDING[group.size].select,
        className,
      )}
    />
  );
}
