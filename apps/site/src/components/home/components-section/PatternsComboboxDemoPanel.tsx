"use client";

import { useState } from "react";
import { getDemoUrl } from "@/lib/utils";
import {
  COMBOBOX_DESCRIPTION,
  COMBOBOX_LABEL,
  quote,
} from "@/components/demo/home/landing-demo.data";
import { ComponentDemoPanel, DemoHint } from "./ComponentDemoPanel";

/** A live Combobox: type to filter the patterns and choose several. */
export function PatternsComboboxDemoPanel() {
  const [hears, setHears] = useState<string | null>(null);
  return (
    <ComponentDemoPanel
      bar={<DemoHint>Type “o”, then use the arrow keys and Enter</DemoHint>}
      src={getDemoUrl("components-combobox")}
      title="Combobox preview"
      onReport={(report) =>
        setHears(typeof report.hears === "string" ? report.hears : null)
      }
      handles={[
        "Filters the list as you type",
        "Several choices, shown as tags",
        "Arrow keys, Enter and Escape",
        "Submits in a plain form",
      ]}
      hears={quote(
        hears ?? `${COMBOBOX_LABEL}, combo box. ${COMBOBOX_DESCRIPTION}`,
      )}
    />
  );
}
