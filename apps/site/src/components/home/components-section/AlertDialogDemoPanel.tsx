"use client";

import { useState } from "react";
import { getDemoUrl } from "@/lib/utils";
import {
  ALERT_DIALOG_ORDER,
  quote,
} from "@/components/demo/home/landing-demo.data";
import { ComponentDemoPanel, DemoHint } from "./ComponentDemoPanel";

/** Adire UI's AlertDialog: a real modal, so focus moves in, Tab stays inside, and Esc returns it. */
export function AlertDialogDemoPanel() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <ComponentDemoPanel
      bar={<DemoHint>Open it, press Tab, then Esc</DemoHint>}
      src={getDemoUrl("components-dialog")}
      title="AlertDialog preview"
      onReport={(report) => setIsOpen(report.isOpen === true)}
      handles={[
        "Focus moves in",
        "Tab stays inside",
        "Esc closes it",
        "Focus returns to the button",
      ]}
      hears={quote(
        isOpen
          ? `Cancel order ${ALERT_DIALOG_ORDER}?, dialog`
          : `Cancel order ${ALERT_DIALOG_ORDER}, button`,
      )}
    />
  );
}
