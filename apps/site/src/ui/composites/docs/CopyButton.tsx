"use client";

import { Button, type ButtonStyleProps } from "@/ui/base/button";
import { useCopyToClipboard } from "@/lib/hooks";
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
  const { isCopied, copy } = useCopyToClipboard();

  return (
    <span className={cn("inline-flex", className)}>
      <Button
        variant={variant}
        tone={tone}
        size={size}
        className={buttonClassName}
        onClick={() => void copy(text)}
      >
        {isCopied ? "Copied" : label}
      </Button>
      <span role="status" className="sr-only">
        {isCopied ? "Copied to the clipboard" : ""}
      </span>
    </span>
  );
}
