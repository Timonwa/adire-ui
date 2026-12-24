"use client";

import type { ReactNode } from "react";
import { Stage } from "./Stage";
import { reportHeight, usePreviewFrame } from "./use-preview-frame";

/** A docs example on the stage, taking the page's mode and telling the page its height. */
export function ExampleFrame({ children }: { children: ReactNode }) {
  usePreviewFrame();
  return (
    <Stage className="flex items-center justify-center">
      <div
        ref={reportHeight}
        className="flex w-full flex-wrap items-center justify-center gap-3 p-6"
      >
        {children}
      </div>
    </Stage>
  );
}
