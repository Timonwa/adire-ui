import { Link } from "@/ui/base/link";
import { PreviewStage } from "@/ui/blocks/PreviewStage";
import type { Tier } from "@/lib/types";

export interface ComponentCardProps {
  tier: Tier;
  name: string;
  title: string;
  description: string;
  href: string;
}

/** A component on the Components page: its Default story live, small, over its name and one line. */
export function ComponentCard({
  tier,
  name,
  title,
  description,
  href,
}: ComponentCardProps) {
  return (
    <div className="relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-surface-raised transition-colors focus-within:border-border-strong hover:border-border-strong">
      {/* A picture of the component: inert, so its controls never take focus or clicks, and the link
          below is the card's one stop. At three quarters size, so most stories fit the tile. */}
      <div
        inert
        aria-hidden="true"
        className="dot-field relative h-24 overflow-hidden border-b border-border bg-bg-subtle sm:h-32"
      >
        <div className="absolute inset-0 h-[133.34%] w-[133.34%] origin-top-left scale-75">
          <PreviewStage
            tier={tier}
            name={name}
            exportName="Default"
            title={`${title} preview`}
            heightClass="h-full"
            framed={false}
            surface="page"
            className="[&>iframe]:w-full"
          />
        </div>
      </div>
      <div className="p-3 sm:p-4">
        <p className="text-sm font-medium text-heading sm:text-base">
          {/* The whole card is the link's target, through this overlay. */}
          <Link
            href={href}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {title}
          </Link>
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
      </div>
    </div>
  );
}
