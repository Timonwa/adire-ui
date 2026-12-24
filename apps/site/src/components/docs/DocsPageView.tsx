import type { ReactNode } from "react";
import { getEditUrl, ROUTES } from "@/lib/config";
import { getNavSection } from "@/lib/utils";
import {
  findComponent,
  getPagePlace,
  getStorybookPath,
  getDocsPageContent,
  toDocsHref,
} from "@/lib/server";
import type { DocsPageSource } from "@/lib/server/data/docs.data";
import { DocsPage } from "@/ui/layouts/DocsPage";
import { DocsPageActions } from "@/ui/blocks/DocsPageActions";
import { DocsPageFooter } from "@/ui/blocks/DocsPageFooter";
import { getMDXComponents } from "@/ui/mdx/mdx-components";
import { ComponentMeta } from "@/components/docs/ComponentMeta";
import { DOCS_BLOCKS, getComponentDocsBlocks } from "./docs-blocks";
import { DocsBody, DocsDescription, DocsTitle } from "@/ui/base/docs";

/* A lead may name code in backticks, as the page's own text does. */
function withInlineCode(text: string): ReactNode {
  return text.split(/`([^`]+)`/).map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className="font-mono text-base text-text">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export interface DocsPageViewProps {
  source: DocsPageSource;
  /** The page's address, such as "/docs/base/button" or "/changelog". */
  href: string;
}

/**
 * Every docs page, from its MDX file: header, content, and the pages before and after it.
 * A page under /docs/base or /docs/components is that component's page, so its blocks
 * (install, props, types and exports) are bound to it.
 */
export async function DocsPageView({ source, href }: DocsPageViewProps) {
  const Content = await getDocsPageContent(source);
  const place = getPagePlace(href);
  const [, , tier, name] = href.split("/");
  const component = tier && name ? findComponent(tier, name) : null;
  /* Pages in the Components sidebar start from its catalog, as the docs start from "Docs";
     a folder titled "Components" isn't repeated after it. */
  const isComponentsSection = getNavSection(href) === "components";
  const groupTitle =
    place.group?.title ?? (isComponentsSection ? "Components" : "Docs");
  const groupHref = place.group ? toDocsHref(place.group.id) : undefined;
  const sectionCrumb = isComponentsSection
    ? [
        href === ROUTES.docs.catalog
          ? { label: "Components" }
          : { label: "Components", href: ROUTES.docs.catalog },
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
  const components = getMDXComponents({
    ...DOCS_BLOCKS,
    ...(component ? getComponentDocsBlocks(component) : {}),
  });
  const slug = href.replace(/^\/(docs\/?)?/, "");

  return (
    <DocsPage
      groupTitle={groupTitle}
      headings={source.headings}
      searchSection={
        component
          ? "Components"
          : place.group?.id === "guides"
            ? "Guides"
            : "Docs"
      }
      searchGroup={place.group?.title}
      full={source.full}
      unlisted={source.unlisted}
    >
      <DocsPageActions
        breadcrumbs={breadcrumbs}
        markdown={`# ${source.title}\n\n${source.description}\n\n${source.markdown}`}
        markdownUrl={`/markdown/${slug || "index"}.md`}
        sourceUrl={getEditUrl(source.file).replace("/edit/", "/blob/")}
      />
      <DocsTitle>{source.title}</DocsTitle>
      <DocsDescription>{withInlineCode(source.description)}</DocsDescription>
      {component && (
        <ComponentMeta
          entry={component}
          storybookPath={getStorybookPath(component)}
        />
      )}
      <DocsBody>
        <Content components={components} />
      </DocsBody>
      <DocsPageFooter
        previous={place.previous}
        next={place.next}
        editUrl={getEditUrl(source.file)}
      />
    </DocsPage>
  );
}
