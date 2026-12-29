"use client";

import type { ComponentProps } from "react";

/** AccordionTrigger's props: a `<summary>`'s attributes. */
export type AccordionTriggerProps = ComponentProps<"summary">;

/**
 * The `<summary>` of a disabled AccordionItem. It cancels every press, including a screen
 * reader's, so the panel can't open. It's its own client file, so an accordion with no
 * disabled panel stays free of client JavaScript.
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
