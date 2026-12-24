"use client";

import { cn } from "@/lib/utils";
import type { PreviewMode } from "@/lib/constants";
import { DemoFrame } from "@/ui/blocks/DemoFrame";

export interface PreviewStageProps {
  /** A frame page under /preview/: an example's (`getExampleUrl`) or a theme's (`getThemePreviewUrl`). */
  src: string;
  /** Names the frame for screen readers, such as "Button, sizes". */
  title: string;
  /** Args or seeds for the demo; its own defaults fill the rest. */
  args?: Record<string, unknown>;
  /** Set for a preview with its own mode; otherwise it follows the page. */
  mode?: PreviewMode;
  /** A ring and rounded corners, where no box around the stage already frames it. */
  framed?: boolean;
  /** Grows the frame to the height its demo reports, past the height the classes give it. */
  fitHeight?: boolean;
  onReport?: (report: Record<string, unknown>) => void;
  /** -1 keeps the frame out of the Tab order, for a page of previews that are only to look at. */
  tabIndex?: number;
  /** Sizes the stage; the frame fills it. */
  className?: string;
}

/** Every preview on the site: a demo from the latest release in its frame, on the one preview stage.
    The frame's page paints the stage itself (Stage); the iframe wears the same, so nothing else shows before it loads. */
export function PreviewStage({
  src,
  title,
  args,
  mode,
  framed = false,
  fitHeight,
  onReport,
  tabIndex,
  className,
}: PreviewStageProps) {
  return (
    <div className={cn("flex justify-center", className)}>
      <DemoFrame
        src={src}
        title={title}
        args={args}
        mode={mode}
        fitHeight={fitHeight}
        onReport={onReport}
        loading="lazy"
        tabIndex={tabIndex}
        className={cn(
          "preview-stage w-full",
          framed && "rounded-lg ring-1 ring-border",
        )}
      />
    </div>
  );
}
