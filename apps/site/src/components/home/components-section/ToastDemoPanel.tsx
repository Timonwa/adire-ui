"use client";

import { useState } from "react";
import { getExampleUrl } from "@/lib/utils";
import { quote } from "@/components/demo/home/landing-demo.data";
import { ComponentDemoPanel, DemoHint } from "./ComponentDemoPanel";

/** Adire's Toaster, fed from its demo alone; toasts leave on their own and wait while hovered. */
export function ToastDemoPanel() {
  const [latest, setLatest] = useState<string | null>(null);
  return (
    <ComponentDemoPanel
      bar={
        <DemoHint>
          Toasts stack in the corner, leave on their own, and wait while you
          hover
        </DemoHint>
      }
      src={getExampleUrl("components-toast")}
      title="Toast preview"
      onReport={(report) =>
        setLatest(typeof report.latest === "string" ? report.latest : null)
      }
      handles={[
        "Stacking, newest last",
        "Leaving on a timer",
        "Pausing while hovered",
        "A polite announcement",
      ]}
      hears={latest ? quote(latest) : "Nothing yet. Press the button."}
    />
  );
}
