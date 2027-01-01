import { Link } from "@/ui/base/link";
import type { DocsLink } from "@/lib/types";
import { PreviousNextNav } from "./PreviousNextNav";

export interface DocsPageFooterProps {
  previous: DocsLink | null;
  next: DocsLink | null;
  /** The page's source file, opened for editing on GitHub. */
  editUrl: string;
  /** When the page's file last changed, such as "December 28, 2026"; null hides it. */
  lastUpdated: string | null;
}

/** The previous and next pages in sidebar order, and the page's edit link. */
export function DocsPageFooter({
  previous,
  next,
  editUrl,
  lastUpdated,
}: DocsPageFooterProps) {
  return (
    <footer data-pagefind-ignore className="mt-14">
      <PreviousNextNav label="Pages" previous={previous} next={next} />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-subtle">
        <Link
          external
          variant="plain"
          href={editUrl}
          externalIcon={null}
          className="underline-offset-4 transition-colors hover:text-heading hover:underline"
        >
          Edit this page on GitHub
        </Link>
        {lastUpdated && <p>Last updated {lastUpdated}</p>}
      </div>
    </footer>
  );
}
