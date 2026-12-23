"use client";

import { useState } from "react";
import { CircleAlert } from "lucide-react";
import { Input } from "@/ui/base/input";
import {
  ComponentDemoPanel,
  DemoStateSwitch,
  quote,
} from "./ComponentDemoPanel";

type FieldState = "idle" | "error" | "disabled";

const STATES = [
  { value: "idle", label: "Default" },
  { value: "error", label: "Error" },
  { value: "disabled", label: "Disabled" },
];

const HINT = "We text when the cloth is ready.";
const ERROR = "Enter all 11 digits.";

const FIELDS: Record<
  FieldState,
  { value: string; description: string; hears: string }
> = {
  idle: {
    value: "0803 123 4567",
    description: HINT,
    hears: `Buyer's phone, edit text. ${HINT}`,
  },
  error: {
    value: "0803 12",
    description: HINT,
    hears: `Buyer's phone, invalid entry. ${ERROR}`,
  },
  disabled: {
    value: "0803 123 4567",
    description: "Locked while the order is collected.",
    hears: "Buyer's phone, dimmed.",
  },
};

const isFieldState = (value: string): value is FieldState => value in FIELDS;

/** Adire's Input in each of its states, with the label, hint and error wired to it. */
export function PhoneFieldDemo() {
  const [state, setState] = useState<FieldState>("idle");
  const field = FIELDS[state];
  return (
    <ComponentDemoPanel
      bar={
        <DemoStateSwitch
          label="Field state"
          name="home-field-state"
          options={STATES}
          value={state}
          onValueChange={(value) => {
            if (isFieldState(value)) setState(value);
          }}
        />
      }
      stageClassName="flex items-center justify-center"
      handles={[
        "Label tied to the input",
        "Hint and error, described",
        "aria-invalid set for you",
        "Your own describedby kept",
      ]}
      hears={quote(field.hears)}
    >
      <div className="w-full max-w-80 text-base [&_[data-slot=input-description]]:text-sm [&_[data-slot=input-error]]:mt-1 [&_[data-slot=input-error]]:block [&_[data-slot=input-error]]:text-sm">
        <Input
          /* Remounted per state, so each one starts from its own value. */
          key={state}
          label="Buyer's phone"
          type="tel"
          autoComplete="off"
          defaultValue={field.value}
          description={field.description}
          error={
            state === "error" ? (
              <span className="flex items-center gap-1.5">
                <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
                {ERROR}
              </span>
            ) : undefined
          }
          disabled={state === "disabled"}
          className="h-10 px-3.5"
        />
      </div>
    </ComponentDemoPanel>
  );
}
