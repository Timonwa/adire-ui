"use client";

import { useEffect, useState } from "react";
import { Button, type ButtonStyleProps } from "@/ui/base/button";
import { cn } from "@/lib/utils";

export interface CopyButtonProps extends Pick<
  ButtonStyleProps,
  "variant" | "tone" | "size"
> {
  text: string;
  /** The button's text before it copies, such as "Install". */
  label?: string;
  className?: string;
  buttonClassName?: string;
}

/** "Copy", then "Copied" for two seconds, announced without moving focus. */
export function CopyButton({
  text,
  label = "Copy",
  variant = "ghost",
  tone = "neutral",
  size = "xs",
  className,
  buttonClassName = "font-normal text-muted",
}: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = window.setTimeout(() => setIsCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  return (
    <span className={cn("inline-flex", className)}>
      <Button
        variant={variant}
        tone={tone}
        size={size}
        className={buttonClassName}
        onClick={() => {
          void navigator.clipboard
            .writeText(text)
            .then(() => setIsCopied(true));
        }}
      >
        {isCopied ? "Copied" : label}
      </Button>
      <span role="status" className="sr-only">
        {isCopied ? "Copied to the clipboard" : ""}
      </span>
    </span>
  );
}
