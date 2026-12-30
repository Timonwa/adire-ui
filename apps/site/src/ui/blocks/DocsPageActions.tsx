import { CopyPageMenu } from "@/ui/blocks/CopyPageMenu";
import { Breadcrumbs, type BreadcrumbEntry } from "@/ui/composites/breadcrumbs";

export interface DocsPageActionsProps {
  breadcrumbs: BreadcrumbEntry[];
  markdown: string;
  markdownUrl: string;
  sourceUrl: string;
}

/** The row above a docs page's title: where it sits, and Copy page. */
export function DocsPageActions({
  breadcrumbs,
  markdown,
  markdownUrl,
  sourceUrl,
}: DocsPageActionsProps) {
  return (
    <div
      data-pagefind-ignore
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <Breadcrumbs
        items={breadcrumbs}
        size="sm"
        className="[&_[aria-current=page]]:text-text"
      />
      <CopyPageMenu
        markdown={markdown}
        markdownUrl={markdownUrl}
        sourceUrl={sourceUrl}
      />
    </div>
  );
}
