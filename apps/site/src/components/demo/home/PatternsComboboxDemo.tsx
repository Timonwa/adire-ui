"use client";

import { Combobox } from "@/ui/composites/combobox";
import { Stage } from "../Stage";
import { usePreviewFrame, useReportToPage } from "../use-preview-frame";
import { useSpokenOption } from "./use-spoken-option";
import {
  COMBOBOX_DESCRIPTION,
  COMBOBOX_LABEL,
  PATTERNS,
} from "./landing-demo.data";

/** Adire UI's Combobox, choosing several patterns, which tells the page what a screen reader hears. */
export function PatternsComboboxDemo() {
  usePreviewFrame();
  useReportToPage({ hears: useSpokenOption() });
  return (
    <Stage className="flex justify-center p-5 pt-8 text-text">
      <div className="w-full max-w-80">
        <Combobox
          label={COMBOBOX_LABEL}
          description={COMBOBOX_DESCRIPTION}
          options={PATTERNS}
          multiple
          defaultValue={["eleko"]}
        />
      </div>
    </Stage>
  );
}
