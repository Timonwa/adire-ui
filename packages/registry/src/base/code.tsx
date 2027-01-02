import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** The values of `variant`: whether the code sits in a box. */
export const CODE_VARIANTS = ["soft", "plain"] as const;
/** A value of `variant`: `soft` draws a tinted box with a border, and `plain` shows the monospace font alone. */
export type CodeVariant = (typeof CODE_VARIANTS)[number];

const VARIANTS: Record<CodeVariant, string> = {
  soft: "code-soft",
  plain: "border-0 bg-transparent p-0",
};

/** Code's props, plus every `<code>` attribute. */
export interface CodeProps extends ComponentProps<"code"> {
  /**
   * Whether the code sits in a box: `soft` draws a tinted box with a border, and `plain`
   * shows the monospace font alone.
   * @default "soft"
   */
  variant?: CodeVariant;
}

/**
 * A short piece of code inside a line of text, such as a prop name or a command, in a
 * monospace font. It sizes with the text around it, and a long token wraps rather than
 * overflowing.
 */
export function Code({ variant = "soft", className, ...props }: CodeProps) {
  return (
    <code
      /* The code. */
      data-slot="code"
      className={cn("wrap-break-word", VARIANTS[variant], className)}
      {...props}
    />
  );
}
