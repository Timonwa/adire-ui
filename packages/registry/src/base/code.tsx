import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** The values of `variant`: whether the code sits in a box. */
export const CODE_VARIANTS = ["soft", "plain"] as const;
/** A value of `variant`: a tinted box with a border, or the monospace font alone. */
export type CodeVariant = (typeof CODE_VARIANTS)[number];

/* soft is the code rule in typography.css, so a plain <code> in prose matches. */
const VARIANTS: Record<CodeVariant, string> = {
  soft: "",
  plain: "border-0 bg-transparent p-0",
};

/** Code's props, plus a `<code>`'s attributes. */
export interface CodeProps extends ComponentProps<"code"> {
  /**
   * How the code's box is drawn.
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
