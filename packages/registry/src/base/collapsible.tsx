import type { ComponentProps, ReactNode, ToggleEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { FOCUS_RING } from "@/lib/utils/scales";

/** Collapsible's props, plus every `<details>` attribute except `open`, which it takes as a boolean of its own. */
export interface CollapsibleProps extends Omit<
  ComponentProps<"details">,
  "open" | "title"
> {
  /** What the reader presses to show or hide the content, such as "Show the dyeing steps". It's the `<summary>`, so keep it short. */
  trigger: ReactNode;
  /** Whether the content shows, when you keep it in state. Pass it with `onOpenChange`. */
  open?: boolean;
  /**
   * Whether the content shows at first, when you don't pass `open`.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called with `true` when the content opens and `false` when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** Hides the chevron after the trigger, for a trigger that already says it opens, such as "Show more". */
  hideChevron?: boolean;
  /** The content that shows and hides. */
  children: ReactNode;
}

/**
 * One section that shows and hides its content, such as a "Show more" under a summary.
 * It's a native `<details>` with no box of its own, so it opens and closes with no
 * JavaScript and a server component can render it. For a set of panels, use Accordion.
 */
export function Collapsible({
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  hideChevron = false,
  onToggle,
  className,
  children,
  ...props
}: CollapsibleProps) {
  /* Attached only when asked for, so a server component can render it. */
  const handleToggle =
    onOpenChange || onToggle
      ? (event: ToggleEvent<HTMLDetailsElement>) => {
          onToggle?.(event);
          onOpenChange?.(event.currentTarget.open);
        }
      : undefined;

  return (
    <details
      /* The `<details>` holding the trigger and the content. It takes `className`. */
      data-slot="collapsible"
      open={open ?? defaultOpen}
      onToggle={handleToggle}
      className={cn("group details-reveal", className)}
      {...props}
    >
      {/* The summary must be the first child, or the browser adds a "Details" toggle of its own. */}
      <summary
        /* The `<summary>` the reader presses to show or hide the content. */
        data-slot="collapsible-trigger"
        className={cn(
          "inline-flex cursor-pointer list-none items-center gap-1.5 rounded-xs font-medium text-nav-item hover:text-nav-item-hover [&::-webkit-details-marker]:hidden",
          FOCUS_RING,
        )}
      >
        {trigger}
        {!hideChevron && (
          /* A down chevron turning up is the same either way round, so it needs no mirroring. */
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-[1.1em] shrink-0 transition-transform duration-(--duration-base,200ms) group-open:rotate-180"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        )}
      </summary>
      <div
        /* The content that shows while open. */
        data-slot="collapsible-content"
        className="pt-2"
      >
        {children}
      </div>
    </details>
  );
}
