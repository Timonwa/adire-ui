"use client";

import { Check, Copy } from "lucide-react";
import { useCopyToClipboard } from "@/lib/hooks";
import { Button } from "@/ui/base/button";

/** A command as a button: pressing it copies the command, and a check confirms it. */
export function CopyCommand({ command }: { command: string }) {
  const { isCopied, copy } = useCopyToClipboard();

  return (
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
        <span className="sr-only">Copy the command </span>
        {command}
      </span>
      {/* Icons of one size, so the button keeps its width when it confirms. */}
      {isCopied ? (
        <Check aria-hidden="true" className="text-success-text" />
      ) : (
        <Copy aria-hidden="true" />
      )}
      <span role="status" className="sr-only">
        {isCopied ? "Copied to the clipboard" : ""}
      </span>
    </Button>
  );
}
