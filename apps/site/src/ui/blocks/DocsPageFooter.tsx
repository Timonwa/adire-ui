import { ExternalLink } from "@/ui/base/external-link";
import { Link } from "@/ui/base/link";
import type { DocsLink } from "@/lib/types";

export interface DocsPageFooterProps {
  previous: DocsLink | null;
  next: DocsLink | null;
  /** The page's source file, opened for editing on GitHub. */
  editUrl: string;
}

const PAGE_LINK =
  "rounded-xl border border-border p-4 transition-colors hover:border-border-strong";

/** The previous and next pages in sidebar order, and the page's edit link. */
export function DocsPageFooter({
  previous,
  next,
  editUrl,
}: DocsPageFooterProps) {
  return (
    <footer data-pagefind-ignore className="mt-14">
      {(previous || next) && (
        <nav
          aria-label="Pages"
          className="grid grid-cols-1 gap-3 border-t border-border pt-8 text-sm sm:grid-cols-2 sm:gap-4"
        >
          {previous && (
            <Link href={previous.href} className={PAGE_LINK}>
              <span className="text-xs text-muted">Previous</span>
              <span className="mt-1 block font-medium text-heading">
                {previous.title}
              </span>
            </Link>
          )}
          {next && (
            <Link
              href={next.href}
              className={`${PAGE_LINK} text-end sm:col-start-2`}
            >
              <span className="text-xs text-muted">Next</span>
              <span className="mt-1 block font-medium text-heading">
                {next.title}
              </span>
            </Link>
          )}
        </nav>
      )}
      <div className="mt-8 text-xs text-subtle">
        <ExternalLink
          variant="none"
          href={editUrl}
          hideIcon
          className="underline-offset-4 transition-colors hover:text-heading hover:underline"
        >
          Edit this page on GitHub
        </ExternalLink>
      </div>
    </footer>
  );
}
