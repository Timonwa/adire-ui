import { useEffect, useState } from "react";

export interface UseCopyToClipboardOptions {
  resetAfterMs?: number;
}

export interface CopyToClipboard {
  isCopied: boolean;
  /** Writes the text; `isCopied` turns on only once the browser confirms, and it resolves to whether it did. */
  copy: (text: string) => Promise<boolean>;
  /** Turns `isCopied` on without the clipboard, for an action such as a download that confirms the same way. */
  showCopied: () => void;
}

/** Copies text and reports it for a while, so a button can say "Copied" and then go back. */
export function useCopyToClipboard({
  resetAfterMs = 2000,
}: UseCopyToClipboardOptions = {}): CopyToClipboard {
  // A time rather than a boolean, so copying again restarts the countdown.
  const [copiedAt, setCopiedAt] = useState<number | null>(null);

  useEffect(() => {
    if (copiedAt === null) return;
    const timer = window.setTimeout(() => setCopiedAt(null), resetAfterMs);
    return () => window.clearTimeout(timer);
  }, [copiedAt, resetAfterMs]);

  const showCopied = () => setCopiedAt(Date.now());

  const copy = async (text: string) => {
    try {
      // The clipboard is missing outside a secure context, and the write rejects without permission.
      await navigator.clipboard.writeText(text);
    } catch {
      setCopiedAt(null);
      return false;
    }
    showCopied();
    return true;
  };

  return { isCopied: copiedAt !== null, copy, showCopied };
}
