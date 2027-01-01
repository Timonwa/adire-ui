import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { FIELD_HELPER_CLASSES, type Size } from "@/lib/utils/scales";

/** The slots the lines under a field take, so each field keeps names of its own. */
export interface FieldMessageSlots {
  /** The description's slot. */
  description: { "data-slot": string };
  /** The error's slot. */
  error: { "data-slot": string };
}

/** The values of `as`: the element each line under a field renders as. */
export const FIELD_MESSAGE_ELEMENTS = ["span", "div"] as const;
/** A value of `as`: `span`, or `div` for a line that may hold a list or paragraphs. */
export type FieldMessageElement = (typeof FIELD_MESSAGE_ELEMENTS)[number];

/** FieldMessages' props. */
export interface FieldMessagesProps {
  /** The field's size, which sets the lines' text size. */
  size: Size;
  /** The line that explains the field. */
  description?: ReactNode;
  /** The description's `id`, for the control's `aria-describedby`. */
  descriptionId: string;
  /** The message that says what's wrong. It shows under the description, never in its place. */
  error?: ReactNode;
  /** The error's `id`, for the control's `aria-describedby`. */
  errorId: string;
  /** The names the two lines carry in the page. */
  slots: FieldMessageSlots;
  /** What sits at the end of the row, such as a character count. */
  end?: ReactNode;
  /**
   * The element each line renders as. Use `div` where a description may hold a list or paragraphs.
   * @default "span"
   */
  as?: FieldMessageElement;
}

/**
 * The description and error under a field, drawn the same under every one. Both show when
 * both are given: the description states the rule, and the reader needs it most while
 * fixing the error. It renders nothing when there's nothing to say.
 */
export function FieldMessages({
  size,
  description,
  descriptionId,
  error,
  errorId,
  slots,
  end,
  as: Line = "span",
}: FieldMessagesProps) {
  if (!description && !error && !end) return null;
  return (
    <Line
      className={cn(
        "mt-1.5 flex items-baseline justify-between gap-3",
        FIELD_HELPER_CLASSES[size],
      )}
    >
      <Line className="flex min-w-0 flex-1 flex-col gap-1">
        {description && (
          <Line
            {...slots.description}
            id={descriptionId}
            className="text-muted"
          >
            {description}
          </Line>
        )}
        {error && (
          /* Described, not live: a live error can be read twice, so the app moves focus on submit. */
          <Line {...slots.error} id={errorId} className="text-danger-text">
            {error}
          </Line>
        )}
      </Line>
      {end}
    </Line>
  );
}
