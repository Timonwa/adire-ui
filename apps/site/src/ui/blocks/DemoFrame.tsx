"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  cn,
  isPreviewHeight,
  isPreviewReady,
  isPreviewReport,
  postPreviewMessage as post,
  type PreviewMessage,
} from "@/lib/utils";
import type { PreviewMode } from "@/lib/constants";
import { useThemeMode } from "@/ui/base/theme-mode-provider";

export interface DemoFrameProps {
  /** A page under /preview/ that renders one demo from the latest release. */
  src: string;
  /** Names the frame for screen readers. */
  title: string;
  /** Set for a demo with its own mode; otherwise it follows the page. */
  mode?: PreviewMode;
  /** The demo's settings, sent as they change. */
  args?: Record<string, unknown>;
  /** A theme for the demo to wear over the release's default. */
  themeCss?: string;
  /** Takes the height the demo reports (its `reportHeight` element) as the frame's min-height. */
  fitHeight?: boolean;
  /** Called with what the demo reports about itself (`useReportToPage`), for the page around it. */
  onReport?: (report: Record<string, unknown>) => void;
  loading?: "eager" | "lazy";
  /** -1 keeps a frame out of the Tab order, for a page of previews that are only to look at. */
  tabIndex?: number;
  className?: string;
}

/** A demo from the latest release in an iframe, so it renders with the release's own CSS, beside none of the site's. */
export function DemoFrame({
  src,
  title,
  mode: chosenMode,
  args,
  themeCss,
  fitHeight = false,
  onReport,
  loading,
  tabIndex,
  className,
}: DemoFrameProps) {
  const pageMode = useThemeMode().resolvedMode;
  const mode = chosenMode ?? pageMode;
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    post(frameRef.current, { type: "adire:mode", mode });
  }, [mode]);
  useEffect(() => {
    if (args) post(frameRef.current, { type: "adire:args", args });
  }, [args]);
  useEffect(() => {
    if (themeCss !== undefined)
      post(frameRef.current, { type: "adire:theme", css: themeCss });
  }, [themeCss]);

  const [contentHeight, setContentHeight] = useState<number>();

  /* The frame paints the saved mode itself (ThemeScript); a frame that loads after a change asks for the current state. */
  const onFrameMessage = useEffectEvent((data: unknown) => {
    if (isPreviewHeight(data)) {
      if (fitHeight) setContentHeight(data.height);
      return;
    }
    if (isPreviewReport(data)) {
      onReport?.(data.report);
      return;
    }
    if (!isPreviewReady(data)) return;
    const messages: PreviewMessage[] = [{ type: "adire:mode", mode }];
    if (args) messages.push({ type: "adire:args", args });
    if (themeCss !== undefined)
      messages.push({ type: "adire:theme", css: themeCss });
    for (const message of messages) post(frameRef.current, message);
  });
  useEffect(() => {
    function onMessage(event: MessageEvent<unknown>) {
      if (event.source === frameRef.current?.contentWindow)
        onFrameMessage(event.data);
    }
    window.addEventListener("message", onMessage);
    /* A frame that loaded before this page hydrated has said it's ready already, so ask again. */
    post(frameRef.current, { type: "adire:ping" });
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <iframe
      ref={frameRef}
      src={src}
      title={title}
      loading={loading}
      tabIndex={tabIndex}
      style={
        contentHeight === undefined ? undefined : { minHeight: contentHeight }
      }
      className={cn("block border-0", className)}
    />
  );
}
