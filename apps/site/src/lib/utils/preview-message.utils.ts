import type { PreviewMode } from "@/lib/constants";

/** What a preview frame's parent sends it: args or seeds for the demo, the mode, a theme to wear,
    or a ping on mount, which a frame that loaded first answers with PREVIEW_READY. */
export type PreviewMessage =
  | { type: "adire:args"; args: Record<string, unknown> }
  | { type: "adire:mode"; mode: PreviewMode }
  | { type: "adire:theme"; css: string }
  | { type: "adire:ping" };

/** What a frame sends its parent once it listens, so the parent sends the current state. */
export const PREVIEW_READY = "adire:ready";

export function isPreviewMessage(value: unknown): value is PreviewMessage {
  if (typeof value !== "object" || value === null || !("type" in value))
    return false;
  if (value.type === "adire:args")
    return "args" in value && typeof value.args === "object";
  if (value.type === "adire:mode")
    return "mode" in value && (value.mode === "light" || value.mode === "dark");
  if (value.type === "adire:theme")
    return "css" in value && typeof value.css === "string";
  return value.type === "adire:ping";
}

export function isPreviewReady(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === PREVIEW_READY
  );
}

/** What a frame sends its parent when its measured content changes height (DemoFrame's `fitHeight`). */
export const PREVIEW_HEIGHT = "adire:height";

export interface PreviewHeightMessage {
  type: typeof PREVIEW_HEIGHT;
  height: number;
}

export function isPreviewHeight(value: unknown): value is PreviewHeightMessage {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === PREVIEW_HEIGHT &&
    "height" in value &&
    typeof value.height === "number"
  );
}

/** Sends a frame a message, on the site's own origin only. */
export function postPreviewMessage(
  frame: HTMLIFrameElement | null,
  message: PreviewMessage,
) {
  frame?.contentWindow?.postMessage(message, window.location.origin);
}

/** What a frame tells its page about the demo's own state, such as what a screen reader hears. */
export const PREVIEW_REPORT = "adire:report";

export interface PreviewReportMessage {
  type: typeof PREVIEW_REPORT;
  report: Record<string, unknown>;
}

export function isPreviewReport(value: unknown): value is PreviewReportMessage {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === PREVIEW_REPORT &&
    "report" in value &&
    typeof value.report === "object" &&
    value.report !== null
  );
}
