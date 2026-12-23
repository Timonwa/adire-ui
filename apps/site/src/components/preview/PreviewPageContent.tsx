import { notFound } from "next/navigation";
import { findComponent, listStories } from "@/lib/server";
import { StoryPreview } from "@/ui/blocks/StoryPreview";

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
    <div className="dot-field flex min-h-screen flex-wrap items-center justify-center gap-3 bg-bg p-6 [[data-surface=raised]_&]:bg-surface-raised">
      <StoryPreview
        tier={entry.tier}
        name={entry.name}
        exportName={ref.exportName}
      />
    </div>
  );
}
