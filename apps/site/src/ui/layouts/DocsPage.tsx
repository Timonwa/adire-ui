import type { ReactNode } from "react";
import { ROUTES } from "@/lib/config";
import type { Heading } from "@/lib/types";
import type { SearchSection } from "@/lib/utils";
import { Link } from "@/ui/base/link";
import { PromoCard } from "@/ui/blocks/PromoCard";
import { OnThisPage } from "@/ui/blocks/OnThisPage";
import { PageBar } from "@/ui/blocks/PageBar";

export interface DocsPageProps {
  /** The sidebar group the page belongs to, shown in the phone's bar. */
  groupTitle: string;
  headings: Heading[];
  /** Search's grouping for the page: its section, and the group shown beside a result. */
  searchSection: SearchSection;
  searchGroup?: string;
  /** Wide, with no On this page, for a page that is a grid rather than reading. */
  full?: boolean;
  /** Left out of search: Pagefind indexes only articles marked as its body. */
  unlisted?: boolean;
  children: ReactNode;
}

/** A docs page's frame, as Fumadocs' DocsPage: the phone's bar, the article, and On this page beside it. */
export function DocsPage({
  groupTitle,
  headings,
  searchSection,
  searchGroup,
  full = false,
  unlisted = false,
  children,
}: DocsPageProps) {
  return (
    <>
      <PageBar groupTitle={groupTitle} headings={headings} />
      {/* A grid, so the On this page column is reserved before it arrives and the text never jumps sideways.
          With the sidebar hidden, both caps grow by its 17rem, so the page takes the space it left. */}
      <div
        className={
          full
            ? "mx-auto flex max-w-[80rem] justify-center gap-10 px-5 py-8 sm:px-10 lg:px-16 lg:py-12 group-data-[sidebar=hidden]/docs:max-w-[97rem]"
            : "mx-auto grid max-w-[80rem] grid-cols-[minmax(0,46rem)] justify-center gap-10 px-5 py-8 sm:px-10 lg:px-16 lg:py-12 xl:grid-cols-[minmax(0,46rem)_15rem] group-data-[sidebar=hidden]/docs:max-w-[97rem] lg:group-data-[sidebar=hidden]/docs:grid-cols-[minmax(0,63rem)] xl:group-data-[sidebar=hidden]/docs:grid-cols-[minmax(0,63rem)_15rem]"
        }
      >
        <article
          data-pagefind-body={unlisted ? undefined : true}
          className={full ? "min-w-0 flex-1" : "min-w-0"}
        >
          {/* What search groups a result under; hidden from the page itself. */}
          <span hidden data-pagefind-filter="section">
            {searchSection}
          </span>
          {searchGroup && (
            <span hidden data-pagefind-filter="group">
              {searchGroup}
            </span>
          )}
          {children}
        </article>
        {!full && (
          <aside
            data-pagefind-ignore
            className="sticky top-28 hidden max-h-[calc(100dvh-7rem)] self-start pb-8 xl:flex xl:flex-col xl:gap-8"
          >
            {/* OnThisPage scrolls its own list, so a long page's list never pushes the card out of view. */}
            <OnThisPage headings={headings} />
            <PromoCard title="Make your theme">
              Pick colors, fonts and a style in the{" "}
              <Link
                href={ROUTES.site.builder}
                className="text-text underline decoration-border-strong underline-offset-2 transition-colors hover:text-heading hover:decoration-heading"
              >
                theme builder
              </Link>
              , then install it with one command.
            </PromoCard>
          </aside>
        )}
      </div>
    </>
  );
}
