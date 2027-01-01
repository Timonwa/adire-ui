"use client";

import { Check, Copy } from "lucide-react";
import { useCopyToClipboard } from "@/lib/hooks";
import { Button } from "@/ui/base/button";
import { VisuallyHidden } from "@/ui/base/visually-hidden";

/** A command as a button: pressing it copies the command, and a check confirms it. */
export function CopyCommand({ command }: { command: string }) {
  const { isCopied, copy } = useCopyToClipboard();

  return (
    <>
      <Button
        variant="outline"
        tone="neutral"
        size="lg"
        onClick={() => void copy(command)}
        className="bg-surface-raised font-mono"
      >
        <span aria-hidden="true" className="text-subtle">
          $
        </span>
        <span>
          <VisuallyHidden>Copy the command </VisuallyHidden>
          {command}
        </span>
        {/* Icons of one size, so the button keeps its width when it confirms. */}
        {isCopied ? (
          <Check aria-hidden="true" className="text-success-text" />
        ) : (
          <Copy aria-hidden="true" />
        )}
      </Button>
      <VisuallyHidden role="status">
        {isCopied ? "Copied to the clipboard" : ""}
      </VisuallyHidden>
    </>
  );
}
