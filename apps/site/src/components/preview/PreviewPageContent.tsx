import { notFound } from "next/navigation";
import { findComponent, listStories } from "@/lib/server";
import { Stage } from "@/components/demo/Stage";
import { StoryPreview } from "@/components/demo/StoryPreview";

export interface PreviewPageContentProps {
  tier: string;
  name: string;
  story: string;
}

/** One story on the dotted stage, alone in the page an iframe loads. */
export function PreviewPageContent({
  tier,
  name,
  story,
}: PreviewPageContentProps) {
  const entry = findComponent(tier, name);
  const ref = entry
    ? listStories(entry).find((candidate) => candidate.id === story)
    : undefined;
  if (!entry || !ref) notFound();
  return (
    <Stage className="flex flex-wrap items-center justify-center gap-3 p-6">
      <StoryPreview
        tier={entry.tier}
        name={entry.name}
        exportName={ref.exportName}
      />
    </Stage>
  );
}
