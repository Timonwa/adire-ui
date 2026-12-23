"use client";

import { usePreviewFrame } from "../use-preview-frame";
import { IndigoHouse } from "./IndigoHouse";

/** The theme builder's frame: Indigo House in the theme the builder sends, over the release's default. */
export function BuilderFrame() {
  const { themeCss } = usePreviewFrame();
  return (
    <>
      {themeCss && <style>{themeCss}</style>}
      <IndigoHouse />
    </>
  );
}
