import { getEditUrl, ROUTES } from "@/lib/config";
import { getNavSection, getSidebarTitle } from "@/lib/utils";
import {
  getPagePlace,
  getPageComponent,
  getStorybookPath,
  getDocsPageContent,
  getDocsPageMarkdown,
  getLastModified,
  getLastUpdated,
  toDocsHref,
} from "@/lib/server";
import type { DocsPageSource } from "@/lib/server/data/docs.data";
import { DocsPage } from "@/ui/layouts/DocsPage";
import { DocsPageActions } from "@/ui/blocks/DocsPageActions";
import { DocsPageFooter } from "@/ui/blocks/DocsPageFooter";
import { getMDXComponents } from "@/ui/mdx/mdx-components";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  toBreadcrumbData,
  toDocsPageData,
} from "@/components/seo/structured-data";
import { toShareImageName } from "@/components/share/docs-share-image";
import { AiTip } from "@/components/docs/AiTip";
import { ComponentMeta } from "@/components/docs/ComponentMeta";
import { DOCS_BLOCKS } from "./docs-blocks";
import { DocsBody, DocsDescription, DocsTitle, DocText } from "@/ui/base/docs";

export interface DocsPageViewProps {
  source: DocsPageSource;
  /** The page's address, such as "/docs/base/button". */
  href: string;
}

/**
 * Every docs page, from its MDX file: header, content, and the pages before and after it.
 * A page whose blocks name a registry item documents that component, so its header links
 * to the item's source and Storybook page.
 */
export async function DocsPageView({ source, href }: DocsPageViewProps) {
  const Content = await getDocsPageContent(source);
  const place = getPagePlace(href);
  const component = getPageComponent(source);
  /* Pages in the Components sidebar start from its overview, as the docs start from "Docs";
     a folder titled "Components" isn't repeated after it. */
  const isComponentsSection = getNavSection(href) === "components";
  const groupTitle =
    place.group?.title ?? (isComponentsSection ? "Components" : "Docs");
  const groupHref = place.group ? toDocsHref(place.group.folder) : undefined;
  const sectionCrumb = isComponentsSection
    ? [
        href === ROUTES.docs.components
          ? { label: "Components" }
          : { label: "Components", href: ROUTES.docs.components },
      ]
    : [];
  const groupCrumb =
    isComponentsSection && (!place.group || groupTitle === "Components")
      ? []
      : [
          /* Inside the Components section, and in an unlisted folder with no sidebar, the
             folder's name leads back to its index. */
          (isComponentsSection || source.unlisted) &&
          groupHref &&
          href !== groupHref
            ? { label: groupTitle, href: groupHref }
            : { label: groupTitle },
        ];
  const breadcrumbs = [
    ...sectionCrumb,
    ...groupCrumb,
    ...(place.parent
      ? [{ label: place.parent.title, href: place.parent.href }]
      : []),
    /* The page's name in the sidebar, so an overview reads "Components › Overview". */
    { label: source.sidebarTitle || source.title },
  ];
  const breadcrumbData = toBreadcrumbData(
    isComponentsSection || href === "/docs"
      ? breadcrumbs
      : [{ label: "Docs", href: ROUTES.docs.root }, ...breadcrumbs],
  );
  const components = getMDXComponents(DOCS_BLOCKS);
  const slug = href.replace(/^\/(docs\/?)?/, "");
  /* The AI tip, unless the page's body opens with a PageTip of its own; never on the two
     pages it links to. */
  const showAiTip =
    !/^\s*<PageTip\b/.test(source.body) &&
    slug !== "get-started/ai-tools" &&
    slug !== "get-started/mcp-server";
  const tip = showAiTip ? <AiTip /> : null;

  return (
    <DocsPage
      groupTitle={groupTitle}
      headings={source.headings}
      searchSection={getSidebarTitle(href)}
      searchGroup={place.group?.title}
      full={source.full}
      unlisted={source.unlisted}
    >
      <JsonLd
        data={toDocsPageData({
          title: source.title,
          description: source.summary,
          href,
          image: `docs/${toShareImageName(source.slug)}`,
          lastModified: getLastModified(source.file),
        })}
      />
      {breadcrumbData && <JsonLd data={breadcrumbData} />}
      <DocsPageActions
        breadcrumbs={breadcrumbs}
        markdown={getDocsPageMarkdown(source)}
        markdownUrl={`/markdown/${slug || "index"}.md`}
        sourceUrl={getEditUrl(source.file).replace("/edit/", "/blob/")}
      />
      <DocsTitle>{source.title}</DocsTitle>
      <DocsDescription>
        <DocText text={source.description} />
      </DocsDescription>
      {(component || tip) && (
        <div data-pagefind-ignore className="mt-5 flex flex-col gap-4 text-sm">
          {component && (
            <ComponentMeta
              entry={component}
              storybookPath={getStorybookPath(component)}
            />
          )}
          {tip}
        </div>
      )}
      <DocsBody>
        <Content components={components} />
      </DocsBody>
      <DocsPageFooter
        previous={place.previous}
        next={place.next}
        editUrl={getEditUrl(source.file)}
        lastUpdated={getLastUpdated(source.file)}
      />
    </DocsPage>
  );
}
