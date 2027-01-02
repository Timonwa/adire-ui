import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Kbd's props, plus every `<kbd>` attribute. */
export interface KbdProps extends ComponentProps<"kbd"> {
  /** What a screen reader says in place of the key's symbol, such as "Command" for ⌘. The symbol stays on screen. Leave it out when the key shows a word. */
  label?: string;
}

/**
 * A key on the keyboard, such as Enter or ⌘, drawn as a keycap. For a shortcut, wrap
 * several in an outer `<kbd>`, as HTML does for a key combination.
 */
export function Kbd({ label, className, children, ...props }: KbdProps) {
  return (
    <kbd
      /* The keycap. */
      data-slot="kbd"
      /* The keycap look is the kbd rule in typography.css, so a plain <kbd> in prose matches. */
      className={cn(className)}
      {...props}
    >
      {label ? (
        <>
          <span aria-hidden="true">{children}</span>
          <span className="sr-only">{label}</span>
        </>
      ) : (
        children
      )}
    </kbd>
  );
}
