import type { ComponentProps, ReactNode } from "react";
import { IconButton, type IconButtonCommonProps } from "@/ui/base/icon-button";

/** CloseButton's props: IconButton's look, a `<button>`'s attributes, and a label that defaults to "Close". */
export interface CloseButtonProps
  extends
    Omit<IconButtonCommonProps, "label">,
    Omit<ComponentProps<"button">, "aria-label"> {
  /**
   * The button's accessible name, such as "Close the price list" or a translation.
   * @default "Close"
   */
  label?: string;
  /**
   * The icon, in place of the ✕.
   * @default An ✕ drawn in the text color
   */
  icon?: ReactNode;
}

/** The ✕ drawn when no `icon` is passed. */
function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/**
 * The button that closes or dismisses something, such as a panel, a banner, or a toast: a
 * ghost IconButton with an ✕ and the name "Close". Use one close control everywhere, so
 * every panel closes the same way.
 */
export function CloseButton({
  label = "Close",
  icon,
  size = "sm",
  ...props
}: CloseButtonProps) {
  return (
    <IconButton
      /* The close button. */
      data-slot="close-button"
      label={label}
      size={size}
      {...props}
    >
      {icon ?? <CloseIcon />}
    </IconButton>
  );
}
