import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** The values of `orientation`: whether the buttons sit in a row or a column. */
export const BUTTON_GROUP_ORIENTATIONS = ["horizontal", "vertical"] as const;
/** A value of `orientation`: `horizontal` for a row, `vertical` for a column. */
export type ButtonGroupOrientation = (typeof BUTTON_GROUP_ORIENTATIONS)[number];

/* Joined buttons drop the corners they share. Two with borders overlap by a pixel, so one
   line parts them; ones without leave a pixel open, or their fills would run together. Each
   button's own shadow goes, since it would fall on its neighbor. The focused one rises, so
   its ring isn't covered. */
const JOINED: Record<ButtonGroupOrientation, string> = {
  horizontal:
    "[&>*:not(:first-child)]:ms-px [&>.border:not(:first-child)]:-ms-px [&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none [&>*]:shadow-none [&>*:focus-visible]:z-10",
  vertical:
    "[&>*:not(:first-child)]:mt-px [&>.border:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none [&>*]:shadow-none [&>*:focus-visible]:z-10",
};

/** ButtonGroup's props, plus a `<div>`'s attributes. */
export interface ButtonGroupProps extends ComponentProps<"div"> {
  /** Names the group for screen readers, such as "Text alignment". It isn't shown. */
  label?: string;
  /** Sets the buttons apart in place of joining them into one shape. Use it for `ghost` and `link` buttons, which have no edge to share, and for a group that may wrap. */
  spaced?: boolean;
  /**
   * Whether the buttons sit in a row or a column.
   * @default "horizontal"
   */
  orientation?: ButtonGroupOrientation;
}

/**
 * A set of related Buttons or IconButtons, joined into one shape or, with
 * `spaced`, set apart, such as the actions on a toolbar. Each button keeps its own Tab stop.
 */
export function ButtonGroup({
  label,
  spaced = false,
  orientation = "horizontal",
  className,
  ...props
}: ButtonGroupProps) {
  return (
    <div
      /* The group holding the buttons. */
      data-slot="button-group"
      role="group"
      aria-label={label}
      data-orientation={orientation}
      className={cn(
        "inline-flex",
        orientation === "vertical" ? "flex-col" : "flex-row flex-wrap",
        spaced ? "gap-2" : JOINED[orientation],
        className,
      )}
      {...props}
    />
  );
}
