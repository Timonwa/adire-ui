import type { ReactNode } from "react";
import { getEditUrl } from "@/lib/config";
import {
  findComponent,
  getPagePlace,
  getReleaseInfo,
  getStoryTitle,
  isClientComponent,
  isReleased,
  getDocsPageContent,
  toDocsHref,
} from "@/lib/server";
import type { DocsPageSource } from "@/lib/server/data/docs.data";
import { DocsPage } from "@/ui/layouts/DocsPage";
import { DocsPageActions } from "@/ui/blocks/DocsPageActions";
import { DocsPageFooter } from "@/ui/blocks/DocsPageFooter";
import {
  getComponentMDXComponents,
  getMDXComponents,
} from "@/ui/mdx/mdx-components";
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
 * (playground, install, props) are bound to it.
 */
export async function DocsPageView({ source, href }: DocsPageViewProps) {
  const Content = await getDocsPageContent(source);
  const place = getPagePlace(href);
  const [, , tier, name] = href.split("/");
  const component = tier && name ? findComponent(tier, name) : null;
  const groupTitle = place.group?.title ?? "Docs";
  const breadcrumbs = [
    /* An unlisted folder has no sidebar, so its name leads back to its index. */
    source.unlisted && place.group && href !== toDocsHref(place.group.id)
      ? { label: groupTitle, href: toDocsHref(place.group.id) }
      : { label: groupTitle },
    ...(place.parent
      ? [{ label: place.parent.title, href: place.parent.href }]
      : []),
    /* The page's name in the sidebar, so an overview reads "Components › Overview". */
    { label: source.sidebarTitle || source.title },
  ];
  const components = getMDXComponents({
    ...DOCS_BLOCKS,
    ...(component
      ? {
          ...getComponentMDXComponents(component),
          ...getComponentDocsBlocks(component),
        }
      : {}),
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
          tierTitle={groupTitle}
          isClient={isClientComponent(component)}
          storyTitle={getStoryTitle(component)}
          releaseVersion={getReleaseInfo().version}
          isReleased={isReleased(component)}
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
