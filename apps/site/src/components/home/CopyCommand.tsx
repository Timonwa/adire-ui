"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/base/button";

/** A command as a button: pressing it copies the command, and a check confirms it. */
export function CopyCommand({
  command,
  className,
}: {
  command: string;
  className?: string;
}) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = window.setTimeout(() => setIsCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  return (
    <Button
      variant="outline"
      tone="neutral"
      onClick={() => {
        void navigator.clipboard
          .writeText(command)
          .then(() => setIsCopied(true));
      }}
      className={cn(
        "h-11 gap-3 rounded-lg border-border-strong px-4 font-mono text-sm font-normal text-heading hover:border-heading",
        className,
      )}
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
        <Check
          aria-hidden="true"
          className="size-4 shrink-0 text-success-text"
        />
      ) : (
        <Copy aria-hidden="true" className="size-4 shrink-0 text-subtle" />
      )}
      <span role="status" className="sr-only">
        {isCopied ? "Copied to the clipboard" : ""}
      </span>
    </Button>
  );
}
