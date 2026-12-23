import type { Tier } from "@/lib/types";
import { StoryPreview } from "@/ui/blocks/StoryPreview";

export interface PreviewPageContentProps {
  tier: Tier;
  name: string;
  exportName: string;
}

/** One story on the dotted stage, alone in the page an iframe loads. */
export function PreviewPageContent({
  tier,
  name,
  exportName,
}: PreviewPageContentProps) {
  return (
    <div className="dot-field flex min-h-screen flex-wrap items-center justify-center gap-3 bg-bg p-6 [[data-surface=raised]_&]:bg-surface-raised">
      <StoryPreview tier={tier} name={name} exportName={exportName} />
    </div>
  );
}
