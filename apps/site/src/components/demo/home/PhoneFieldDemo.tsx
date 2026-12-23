"use client";

import { CircleAlert } from "lucide-react";
import { Input } from "@adire/release/ui/base/input";
import { Stage } from "../Stage";
import { usePreviewFrame } from "../use-preview-frame";
import { FIELD_ERROR, FIELDS, isFieldState } from "./landing-demo.data";

/** Adire's Input in the state the page's switch sends, with the label, hint and error wired to it. */
export function PhoneFieldDemo() {
  const { args } = usePreviewFrame();
  const state = isFieldState(args.state) ? args.state : "idle";
  const field = FIELDS[state];
  return (
    <Stage className="flex items-center justify-center p-5 text-sm text-text">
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
                {FIELD_ERROR}
              </span>
            ) : undefined
          }
          disabled={state === "disabled"}
          className="h-10 px-3.5"
        />
      </div>
    </Stage>
  );
}
