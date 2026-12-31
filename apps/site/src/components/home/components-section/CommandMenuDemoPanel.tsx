"use client";

import { useState } from "react";
import { getDemoUrl } from "@/lib/utils";
import {
  COMMAND_MENU_TRIGGER,
  quote,
} from "@/components/demo/home/landing-demo.data";
import { ComponentDemoPanel, DemoHint } from "./ComponentDemoPanel";

/** A live CommandMenu: open it, type to find a command and run it. */
export function CommandMenuDemoPanel() {
  const [hears, setHears] = useState<string | null>(null);
  return (
    <ComponentDemoPanel
      bar={<DemoHint>Open it, type “order”, then press Enter</DemoHint>}
      src={getDemoUrl("components-command-menu")}
      title="CommandMenu preview"
      onReport={(report) =>
        setHears(typeof report.hears === "string" ? report.hears : null)
      }
      handles={[
        "Finds a command by any word in it",
        "Arrow keys, Enter and Escape",
        "Focus stays inside while it's open",
        "Focus returns to the button",
      ]}
      hears={quote(hears ?? `${COMMAND_MENU_TRIGGER}, button`)}
    />
  );
}
