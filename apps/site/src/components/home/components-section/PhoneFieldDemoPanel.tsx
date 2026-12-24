"use client";

import { useMemo, useState } from "react";
import { getExampleUrl } from "@/lib/utils";
import {
  FIELD_STATES,
  FIELDS,
  isFieldState,
  quote,
  type FieldState,
} from "@/components/demo/home/landing-demo.data";
import { ComponentDemoPanel, DemoStateSwitch } from "./ComponentDemoPanel";

/** Adire's Input in each of its states, with the label, hint and error wired to it. */
export function PhoneFieldDemoPanel() {
  const [state, setState] = useState<FieldState>("idle");
  const args = useMemo(() => ({ state }), [state]);
  return (
    <ComponentDemoPanel
      bar={
        <DemoStateSwitch
          label="Field state"
          name="home-field-state"
          options={FIELD_STATES}
          value={state}
          onValueChange={(value) => {
            if (isFieldState(value)) setState(value);
          }}
        />
      }
      src={getExampleUrl("components-field")}
      title="Input preview"
      args={args}
      handles={[
        "Label tied to the input",
        "Hint and error, described",
        "aria-invalid set for you",
        "Your own describedby kept",
      ]}
      hears={quote(FIELDS[state].hears)}
    />
  );
}
