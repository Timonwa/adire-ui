import type { MDXComponents } from "mdx/types";
import { ExternalLink } from "@/ui/base/external-link";
import { CardGrid } from "@/ui/blocks/CardGrid";
import { NotReleased } from "@/ui/blocks/NotReleased";
import { Playground as PlaygroundBlock } from "@/ui/blocks/Playground";
import { GITHUB_URL } from "@/lib/config";
import { CARD_DESCRIPTIONS, UTILITY_DESCRIPTIONS } from "@/lib/data";
import {
  findComponent,
  getComponentDescription,
  getDocsPageSource,
  getFolderPages,
  getExports,
  getInstallDetails,
  getProps,
  getReleases,
  getRootElements,
  getStoryCode,
  isReleased,
} from "@/lib/server";
import type { ComponentEntry } from "@/lib/types";
import { ReleaseList } from "@/components/changelog/ReleaseList";
import { ComponentExports } from "@/components/docs/ComponentExports";
import { ComponentInstall } from "@/components/docs/ComponentInstall";
import { ComponentProps } from "@/components/docs/ComponentProps";
import { ThemeList } from "@/components/docs/ThemeList";

/**
 * A folder's pages as cards, in its meta.json's order: every overview uses it, whatever the
 * pages are. A card's line is the hand-written one when there is one, then the component's
 * registry description, then the page's own.
 */
function PageGrid({ folder }: { folder: string }) {
  return (
    <CardGrid
      cards={getFolderPages(folder).map((link) => {
        const slug = link.href.replace(/^\/docs\//, "");
        const name = slug.split("/").at(-1) ?? "";
        const component = findComponent(folder, name);
        return {
          name,
          title: link.title,
          description:
            CARD_DESCRIPTIONS[name] ??
            UTILITY_DESCRIPTIONS[name] ??
            (component ? getComponentDescription(component) : null) ??
            getDocsPageSource(slug)?.summary ??
            "",
          href: link.href,
        };
      })}
    />
  );
}

/** Every release of the CLI and the components, from their changelogs. */
function Releases() {
  const releases = getReleases();
  return (
    <div className="not-prose">
      {releases.length > 0 ? (
        <ReleaseList releases={releases} />
      ) : (
        <div className="mt-10 flex flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong px-6 py-14 text-center">
          <p className="font-medium text-heading">No release is out</p>
          <p className="text-sm text-muted">
            Each release of the CLI and the components lists here when it ships.
          </p>
        </div>
      )}
      <p className="mt-8 text-xs text-subtle">
        <ExternalLink
          variant="none"
          href={`${GITHUB_URL}/releases`}
          hideIcon
          className="underline-offset-4 transition-colors hover:text-heading hover:underline"
        >
          Every release on GitHub
        </ExternalLink>
      </p>
    </div>
  );
}

/** Blocks any page may use: data the site reads from the registry and the changelogs. */
export const DOCS_BLOCKS: MDXComponents = {
  PageGrid,
  Releases,
  ThemeList,
};

/** Blocks for a component's own page, bound to that component, as Fumadocs passes per-page components. */
export function getComponentDocsBlocks(entry: ComponentEntry): MDXComponents {
  return {
    Playground: () => (
      <div className="not-prose" data-pagefind-ignore>
        {isReleased(entry) ? (
          <PlaygroundBlock
            tier={entry.tier}
            name={entry.name}
            title={entry.title}
            staticCode={getStoryCode(entry.tier, entry.name, "Default") ?? ""}
          />
        ) : (
          <NotReleased title={entry.title} heightClass="h-72" />
        )}
      </div>
    ),
    Install: () => (
      <ComponentInstall
        title={entry.title}
        name={entry.name}
        install={getInstallDetails(entry)}
      />
    ),
    PropsTable: () => (
      <ComponentProps
        title={entry.title}
        props={getProps(entry)}
        elements={getRootElements(entry)}
      />
    ),
    TypesAndExports: () => (
      <ComponentExports
        fileName={entry.path.split("/").pop() ?? entry.path}
        exports={getExports(entry)}
      />
    ),
  };
}
