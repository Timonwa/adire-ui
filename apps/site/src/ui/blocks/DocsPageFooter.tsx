import { Link } from "@/ui/base/link";
import { Card } from "@/ui/composites/card";
import type { DocsLink } from "@/lib/types";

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
      {(previous || next) && (
        <nav
          aria-label="Pages"
          className="grid grid-cols-1 gap-3 border-t border-border pt-8 text-sm sm:grid-cols-2 sm:gap-4"
        >
          {previous && (
            <Card href={previous.href} variant="outline">
              {/* One block, so the card's own gap doesn't part the label from the name. */}
              <div>
                <span className="text-xs text-muted">Previous</span>
                <span className="mt-1 block font-medium text-heading">
                  {previous.title}
                </span>
              </div>
            </Card>
          )}
          {next && (
            <Card
              href={next.href}
              variant="outline"
              className="text-end sm:col-start-2"
            >
              <div>
                <span className="text-xs text-muted">Next</span>
                <span className="mt-1 block font-medium text-heading">
                  {next.title}
                </span>
              </div>
            </Card>
          )}
        </nav>
      )}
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
