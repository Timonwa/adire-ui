"use client";

import { Suspense, use, useEffect, useState } from "react";
import { reflectMode } from "@/ui/base/theme-script";
import { getStoryArgs, renderStory, type Args } from "@/lib/utils";
import { loadStoryModule } from "@/lib/utils/story/load.utils";
import type { Tier } from "@/lib/types";

/** What a preview frame's parent sends it: the reader's args and the mode to show. */
export type PreviewMessage =
  | { type: "adire:args"; args: Args }
  | { type: "adire:mode"; mode: "light" | "dark" };

export const PREVIEW_READY = "adire:ready";

function isPreviewMessage(value: unknown): value is PreviewMessage {
  if (typeof value !== "object" || value === null || !("type" in value))
    return false;
  if (value.type === "adire:args")
    return "args" in value && typeof value.args === "object";
  if (value.type === "adire:mode")
    return "mode" in value && (value.mode === "light" || value.mode === "dark");
  return false;
}

function Story({
  tier,
  name,
  exportName,
  overrides,
}: {
  tier: Tier;
  name: string;
  exportName: string;
  overrides: Args;
}) {
  const storyModule = use(loadStoryModule(tier, name));
  return (
    <>
      {renderStory(
        storyModule,
        exportName,
        getStoryArgs(storyModule, exportName, overrides),
      )}
    </>
  );
}

/** The inside of a preview frame: one story, re-rendered as the parent page sends new args or a mode. */
export function StoryPreview({
  tier,
  name,
  exportName,
}: {
  tier: Tier;
  name: string;
  exportName: string;
}) {
  const [overrides, setOverrides] = useState<Args>({});

  useEffect(() => {
    /* A ?mode= in the address sets the first paint; messages change it after. */
    const mode = new URLSearchParams(window.location.search).get("mode");
    if (mode === "light" || mode === "dark") reflectMode(mode);
    /* The stage's color comes from the box the frame sits in; the preview page styles from this. */
    const surface = new URLSearchParams(window.location.search).get("surface");
    document.documentElement.dataset.surface =
      surface === "raised" ? "raised" : "page";

    function onMessage(event: MessageEvent<unknown>) {
      if (
        event.origin !== window.location.origin ||
        !isPreviewMessage(event.data)
      )
        return;
      if (event.data.type === "adire:mode") reflectMode(event.data.mode);
      else setOverrides(event.data.args);
    }
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <Suspense fallback={null}>
      <Story
        tier={tier}
        name={name}
        exportName={exportName}
        overrides={overrides}
      />
    </Suspense>
  );
}
