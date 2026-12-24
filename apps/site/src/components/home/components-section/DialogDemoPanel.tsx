"use client";

import { useState } from "react";
import { getExampleUrl } from "@/lib/utils";
import { DIALOG_ORDER, quote } from "@/components/demo/home/landing-demo.data";
import { ComponentDemoPanel, DemoHint } from "./ComponentDemoPanel";

/** Adire's Dialog: a real modal, so focus moves in, Tab stays inside, and Esc returns it. */
export function DialogDemoPanel() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <ComponentDemoPanel
      bar={<DemoHint>Open it, press Tab, then Esc</DemoHint>}
      src={getExampleUrl("components-dialog")}
      title="Dialog preview"
      onReport={(report) => setIsOpen(report.isOpen === true)}
      handles={[
        "Focus moves in",
        "Tab stays inside",
        "Esc closes it",
        "Focus returns to the button",
      ]}
      hears={quote(
        isOpen
          ? `Cancel order ${DIALOG_ORDER}?, dialog`
          : `Cancel order ${DIALOG_ORDER}, button`,
      )}
    />
  );
}
