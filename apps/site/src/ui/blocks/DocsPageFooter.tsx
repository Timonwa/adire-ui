import { ExternalLink } from "@/ui/base/external-link";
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
            <Card href={previous.href} variant="outline" radius="xl" size="sm">
              <span className="text-xs text-muted">Previous</span>
              <span className="mt-1 block font-medium text-heading">
                {previous.title}
              </span>
            </Card>
          )}
          {next && (
            <Card
              href={next.href}
              variant="outline"
              radius="xl"
              size="sm"
              className="text-end sm:col-start-2"
            >
              <span className="text-xs text-muted">Next</span>
              <span className="mt-1 block font-medium text-heading">
                {next.title}
              </span>
            </Card>
          )}
        </nav>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-subtle">
        <ExternalLink
          variant="none"
          href={editUrl}
          hideIcon
          className="underline-offset-4 transition-colors hover:text-heading hover:underline"
        >
          Edit this page on GitHub
        </ExternalLink>
        {lastUpdated && <p>Last updated {lastUpdated}</p>}
      </div>
    </footer>
  );
}
