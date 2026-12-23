"use client";

import { useEffect, useRef, useState } from "react";
import { cn, getPreviewUrl, type Args } from "@/lib/utils";
import {
  PREVIEW_WIDTHS,
  type PreviewMode,
  type PreviewWidth,
} from "@/lib/constants";
import { PREVIEW_READY, type PreviewMessage } from "@/ui/blocks/StoryPreview";
import type { Tier } from "@/lib/types";
import { useThemeMode } from "@/ui/base/theme-mode-provider";

function post(frame: HTMLIFrameElement | null, message: PreviewMessage) {
  frame?.contentWindow?.postMessage(message, window.location.origin);
}

export interface PreviewStageProps {
  tier: Tier;
  name: string;
  exportName: string;
  /** Names the frame for screen readers, such as "Button, sizes". */
  title: string;
  /** Args the reader changed in the playground; the story's own fill the rest. */
  args?: Args;
  /** Set for a preview with its own mode; otherwise it follows the page. */
  mode?: PreviewMode;
  width?: PreviewWidth;
  /** The frame's fixed height, so changing a control never moves the page. */
  heightClass?: string;
  /** Off where the box around the stage already frames it. */
  framed?: boolean;
  /** The surface the story sits on: the page's color, or the raised surface of a box. */
  surface?: "page" | "raised";
  className?: string;
}

/** A story in an iframe, so the component meets real breakpoints, on the dotted stage the design draws. */
export function PreviewStage({
  tier,
  name,
  exportName,
  title,
  args,
  mode: chosenMode,
  width = "desktop",
  heightClass = "h-56",
  framed = true,
  surface = "page",
  className,
}: PreviewStageProps) {
  const pageMode = useThemeMode().resolvedMode;
  const mode = chosenMode ?? pageMode;
  const frameRef = useRef<HTMLIFrameElement>(null);
  /* The frame's first address carries the mode; later changes go by message, without a reload. */
  const [src] = useState(
    () =>
      `${getPreviewUrl(tier, name, exportName)}?mode=${mode}&surface=${surface}`,
  );

  useEffect(() => {
    post(frameRef.current, { type: "adire:mode", mode });
  }, [mode]);

  useEffect(() => {
    if (args) post(frameRef.current, { type: "adire:args", args });
  }, [args]);

  /* A frame that loads after the last change asks for the current state. */
  useEffect(() => {
    function onMessage(event: MessageEvent<unknown>) {
      const isReady =
        event.source === frameRef.current?.contentWindow &&
        typeof event.data === "object" &&
        event.data !== null &&
        "type" in event.data &&
        event.data.type === PREVIEW_READY;
      if (!isReady) return;
      post(frameRef.current, { type: "adire:mode", mode });
      if (args) post(frameRef.current, { type: "adire:args", args });
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [mode, args]);

  return (
    <div className={cn("flex justify-center", heightClass, className)}>
      <iframe
        ref={frameRef}
        src={src}
        title={title}
        loading="lazy"
        className={cn(
          "h-full border-0 bg-transparent",
          framed && "rounded-lg ring-1 ring-border",
          PREVIEW_WIDTHS[width],
        )}
      />
    </div>
  );
}
