"use client";

import { Suspense, use } from "react";
import { getStoryArgs, renderStory, type Args } from "@/lib/utils";
import { loadStoryModule } from "@/lib/utils/story/load.utils";
import type { Tier } from "@/lib/types";
import { usePreviewFrame } from "./use-preview-frame";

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

/** The inside of a preview frame: one of the release's stories, re-rendered as the parent page sends new args or a mode. */
export function StoryPreview({
  tier,
  name,
  exportName,
}: {
  tier: Tier;
  name: string;
  exportName: string;
}) {
  const { args } = usePreviewFrame();
  return (
    <Suspense fallback={null}>
      <Story tier={tier} name={name} exportName={exportName} overrides={args} />
    </Suspense>
  );
}
