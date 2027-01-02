"use client";

import { useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import { useCheckedAfterReset } from "@/lib/utils/state";
import {
  FIELD_HELPER_CLASSES,
  FIELD_LABEL_CLASSES,
  FOCUS_RING_PEER,
  RADIUS_CLASSES,
  type Radius,
  type Size,
  CHOICE_BOX_CLASSES,
  LABEL_TEXT,
} from "@/lib/utils/scales";

/** The values of `type`: the native input inside the card. */
export const CHOICE_CARD_TYPES = ["checkbox", "radio"] as const;
/** A value of `type`: `checkbox` for one of any number, `radio` for one of a set that shares a `name`. */
export type ChoiceCardType = (typeof CHOICE_CARD_TYPES)[number];
/** A value of `size`: the card's padding and text, from `xs` to `3xl`. */
export type ChoiceCardSize = Size;
/** A value of `radius`: the card's corners. */
export type ChoiceCardRadius = Radius;

const PADDING: Record<ChoiceCardSize, string> = {
  xs: "gap-2 p-2",
  sm: "gap-2.5 p-2.5",
  md: "gap-3 p-3.5",
  lg: "gap-3 p-4",
  xl: "gap-3.5 p-5",
  "2xl": "gap-4 p-6",
  "3xl": "gap-5 p-7",
};

/** ChoiceCard's props, plus every `<input>` attribute except `size` and `type`, which reach the native input. */
export interface ChoiceCardProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "children"
> {
  /** The card's label, which names the input inside. Clicking anywhere on the card chooses it. */
  label: ReactNode;
  /** A description under the label, saying what choosing the card means. Screen readers read it with the input. */
  description?: ReactNode;
  /** An icon or a picture at the card's start. An `<svg>` is drawn at `1.25em` whatever `size` is. Give it `aria-hidden`, since the label names the card. */
  icon?: ReactNode;
  /** The native input inside: a checkbox, or a radio that shares a `name` with the other cards in its set. */
  type?: ChoiceCardType;
  /** Sets the card's padding, text, and checkbox or radio together. */
  size?: ChoiceCardSize;
  /** Sets the card's corners. `full` rounds the ends, for a card with one line: on a taller card, the curve cuts into the corners. */
  radius?: ChoiceCardRadius;
}

/**
 * A card the reader chooses as a whole, such as a delivery option or a plan, with a label,
 * a description, and an icon. It's a `<label>` around a native checkbox or radio, so the
 * keys, a form, and what a screen reader says come from the browser.
 */
export function ChoiceCard({
  label,
  description,
  icon,
  type = "checkbox",
  size = "md",
  radius = "lg",
  className,
  id,
  "aria-describedby": consumerDescribedBy,
  checked,
  ref,
  ...props
}: ChoiceCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  useCheckedAfterReset(inputRef, checked);
  const autoId = useId();
  const inputId = id ?? autoId;
  const labelId = `${inputId}-label`;
  const descriptionId = `${inputId}-description`;
  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
  );

  return (
    <label
      htmlFor={inputId}
      /* The card, the label around the input. It takes `className`. */
      data-slot="choice-card"
      className={cn(
        "relative flex cursor-pointer items-start border border-border bg-surface ring-0 ring-inset transition-colors duration-fast",
        "hover:border-border-strong has-checked:ring-1",
        /* Read from the input inside through :has, so a card your app doesn't control needs no state. */
        "has-checked:border-accent has-checked:ring-accent",
        /* forced-colors drops the color; a chosen card takes the system's selection border. */
        "forced-colors:has-checked:border-[Highlight] forced-colors:has-checked:ring-[Highlight]",
        "has-disabled:cursor-not-allowed has-disabled:opacity-50",
        PADDING[size],
        RADIUS_CLASSES[radius],
        className,
      )}
    >
      {icon && (
        <span
          /* The icon or picture at the card's start. */
          data-slot="choice-card-icon"
          className="flex shrink-0 text-muted [&_svg]:size-[1.25em]"
        >
          {icon}
        </span>
      )}
      <span
        /* The box that holds the label and the description. */
        data-slot="choice-card-body"
        className="min-w-0 flex-1"
      >
        <span
          id={labelId}
          /* The card's label. */
          data-slot="choice-card-label"
          className={cn(`${LABEL_TEXT} block`, FIELD_LABEL_CLASSES[size])}
        >
          {label}
        </span>
        {description && (
          <span
            id={descriptionId}
            /* The description under the label. */
            data-slot="choice-card-description"
            className={cn(
              "mt-0.5 block text-muted",
              FIELD_HELPER_CLASSES[size],
            )}
          >
            {description}
          </span>
        )}
      </span>
      <input
        /* The native checkbox or radio, which takes `ref` and every `<input>` prop. */
        data-slot="choice-card-input"
        ref={mergedRef}
        checked={checked}
        id={inputId}
        type={type}
        /* Named by `label` alone: the `<label>` wraps the whole card, description included. */
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        className={cn(
          /* A peer for the focus ring, which the whole card shows through :has. */
          "peer mt-0.5 shrink-0 cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-100",
          CHOICE_BOX_CLASSES[size],
        )}
        {...props}
      />
      {/* The ring around the whole card while its input has keyboard focus. */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -inset-px rounded-[inherit]",
          FOCUS_RING_PEER,
        )}
      />
    </label>
  );
}
