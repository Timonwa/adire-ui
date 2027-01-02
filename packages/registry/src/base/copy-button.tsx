"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { IconButton, type IconButtonCommonProps } from "@/ui/base/icon-button";

/** CopyButton's words: its name before and after a copy. */
export interface CopyButtonLabels {
  /** The button's accessible name, such as "Copy the command". */
  copy: string;
  /** The button's name after a copy, which is also announced. */
  copied: string;
}

/** CopyButton's default words, in English. */
export const DEFAULT_COPY_BUTTON_LABELS: CopyButtonLabels = {
  copy: "Copy",
  copied: "Copied",
};

/** CopyButton's props: IconButton's look, a `<button>`'s attributes, and what to copy. */
export interface CopyButtonProps
  extends
    Omit<IconButtonCommonProps, "label" | "loading">,
    Omit<ComponentProps<"button">, "aria-label" | "value" | "onCopy"> {
  /** The text a press copies to the clipboard, such as a command or an order number. */
  value: string;
  /** Your own words for the button before and after a copy, such as a translation. Any you leave out come from `DEFAULT_COPY_BUTTON_LABELS`. */
  labels?: Partial<CopyButtonLabels>;
  /** Called with the text after it's copied. It isn't called when the browser refuses the copy. */
  onCopy?: (value: string) => void;
  /**
   * How long the button shows "Copied", in milliseconds, before it goes back.
   * @default 2000
   */
  resetAfter?: number;
}

/* As @timonwa/app-utilities' copyTextToClipboard: false when unsupported, denied or not
   in a browser. */
async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/* Lucide `copy`. */
const COPY_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

/* Lucide `check`. */
const COPIED_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

/**
 * A button that copies text to the clipboard, shows a check while it's copied, and
 * announces "Copied" to screen readers without moving focus.
 */
export function CopyButton({
  value,
  labels: labelOverrides,
  onCopy,
  resetAfter = 2000,
  onClick,
  size = "sm",
  ...props
}: CopyButtonProps) {
  const labels = { ...DEFAULT_COPY_BUTTON_LABELS, ...labelOverrides };
  const [isCopied, setIsCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      clearTimeout(resetTimer.current);
    };
  }, []);

  /* As @timonwa/react-hooks' useCopyFeedback. A refused clipboard leaves the label alone. */
  const copy = async (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const isSaved = await copyTextToClipboard(value);
    // A copy that resolves after unmount has nothing left to flag.
    if (!isSaved || !isMounted.current) return;
    clearTimeout(resetTimer.current);
    setIsCopied(true);
    onCopy?.(value);
    resetTimer.current = setTimeout(() => setIsCopied(false), resetAfter);
  };

  return (
    <>
      <IconButton
        /* The copy button. */
        data-slot="copy-button"
        label={isCopied ? labels.copied : labels.copy}
        size={size}
        onClick={copy}
        {...props}
      >
        {isCopied ? COPIED_ICON : COPY_ICON}
      </IconButton>
      <span
        /* Announces the copy; rendered empty first, so screen readers hear the change. */
        data-slot="copy-button-status"
        role="status"
        className="sr-only"
      >
        {isCopied ? labels.copied : ""}
      </span>
    </>
  );
}
