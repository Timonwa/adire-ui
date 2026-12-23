"use client";

import { useEffect, useState } from "react";
import { Button } from "@/ui/base/button";
import { cn } from "@/lib/utils";

/** "Copy", then "Copied" for two seconds, announced without moving focus. */
export function CopyButton({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = window.setTimeout(() => setIsCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  return (
    <span className={cn("inline-flex", className)}>
      <Button
        variant="ghost"
        tone="neutral"
        size="xs"
        className="font-normal text-muted"
        onClick={() => {
          void navigator.clipboard
            .writeText(text)
            .then(() => setIsCopied(true));
        }}
      >
        {isCopied ? "Copied" : "Copy"}
      </Button>
      <span role="status" className="sr-only">
        {isCopied ? "Copied to the clipboard" : ""}
      </span>
    </span>
  );
}
