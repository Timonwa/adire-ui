import { Card } from "@/ui/composites/card";
import type { DocsLink } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface PreviousNextNavProps {
  /** What screen readers call the pair, such as "Pages" or "More posts". */
  label: string;
  previous?: DocsLink | null;
  next?: DocsLink | null;
  className?: string;
}

/** The cards that lead to the page before and the page after, at the foot of every docs page and blog post. */
export function PreviousNextNav({
  label,
  previous,
  next,
  className,
}: PreviousNextNavProps) {
  if (!previous && !next) return null;
  return (
    <nav
      aria-label={label}
      className={cn(
        "grid grid-cols-1 gap-3 border-t border-border pt-8 text-sm sm:grid-cols-2 sm:gap-4",
        className,
      )}
    >
      {previous && <PageCard label="Previous" page={previous} />}
      {next && (
        <PageCard
          label="Next"
          page={next}
          className="text-end sm:col-start-2"
        />
      )}
    </nav>
  );
}

function PageCard({
  label,
  page,
  className,
}: {
  label: string;
  page: DocsLink;
  className?: string;
}) {
  return (
    <Card href={page.href} variant="outline" className={className}>
      {/* One block, so the card's own gap doesn't part the label from the name. */}
      <div>
        <span className="text-xs text-muted">{label}</span>
        <span className="mt-1 block font-medium text-heading">
          {page.title}
        </span>
      </div>
    </Card>
  );
}
