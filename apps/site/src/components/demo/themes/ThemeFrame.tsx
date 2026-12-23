"use client";

import { IndigoHouse } from "../builder/IndigoHouse";
import { usePreviewFrame } from "../use-preview-frame";
import { FullPreviewModeSwitch } from "./FullPreviewModeSwitch";

/** The Themes page's frame: takes the mode its card sends, around Indigo House. */
export function ThemeFrame() {
  usePreviewFrame();
  return (
    <>
      <IndigoHouse />
      <FullPreviewModeSwitch />
    </>
  );
}
