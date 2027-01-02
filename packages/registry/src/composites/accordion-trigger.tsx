"use client";

import type { ComponentProps } from "react";

/** AccordionTrigger's props, which are a `<summary>`'s attributes. Its `onClick` never runs. */
export type AccordionTriggerProps = ComponentProps<"summary">;

/**
 * The `<summary>` of a disabled AccordionItem. It cancels every press, including a screen
 * reader's, so the panel can't open. AccordionItem renders it for you. It's a client file of
 * its own, so an accordion with no disabled panel needs no JavaScript.
 */
export function AccordionTrigger(props: AccordionTriggerProps) {
  return (
    <summary
      /* The `<summary>` the reader presses to open and close the panel. */
      data-slot="accordion-trigger"
      aria-disabled="true"
      tabIndex={-1}
      {...props}
      onClick={(event) => event.preventDefault()}
    />
  );
}
