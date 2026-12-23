import type { MDXComponents } from "mdx/types";
import { ExternalLink } from "@/ui/base/external-link";
import { ComponentCard } from "@/ui/blocks/ComponentCard";
import { NotReleased } from "@/ui/blocks/NotReleased";
import { Playground as PlaygroundBlock } from "@/ui/blocks/Playground";
import { GITHUB_URL } from "@/lib/config";
import { CARD_DESCRIPTIONS, UTILITY_DESCRIPTIONS } from "@/lib/data";
import {
  getComponentDescription,
  getDocsNav,
  getComponentHref,
  getExports,
  getInstallDetails,
  getProps,
  getReleases,
  getRootElements,
  getStoryCode,
  isReleased,
  listComponentPages,
} from "@/lib/server";
import type { ComponentEntry, Tier } from "@/lib/types";
import { ReleaseList } from "@/components/changelog/ReleaseList";
import { ComponentExports } from "@/components/docs/ComponentExports";
import { ComponentInstall } from "@/components/docs/ComponentInstall";
import { ComponentProps } from "@/components/docs/ComponentProps";
import { ThemeList } from "@/components/docs/ThemeList";

/** Every component in a tier as a card with its drawing, from the registry. */
function ComponentGrid({ tier }: { tier: Tier }) {
  const entries = listComponentPages().filter((entry) => entry.tier === tier);
  return (
    <ul
      role="list"
      className="not-prose mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
    >
      {entries.map((entry) => (
        <li key={entry.name} className="flex">
          <ComponentCard
            name={entry.name}
            title={entry.title}
            description={
              CARD_DESCRIPTIONS[entry.name] ?? getComponentDescription(entry)
            }
            href={getComponentHref(entry)}
          />
        </li>
      ))}
    </ul>
  );
}

/** Every utility in the sidebar's Utilities group as a card with its drawing. */
function UtilityGrid() {
  const links =
    getDocsNav().groups.find((group) => group.id === "utilities")?.links ?? [];
  return (
    <ul
      role="list"
      className="not-prose mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
    >
      {links
        .filter((link) => link.href !== "/docs/utilities")
        .map((link) => {
          const slug = link.href.split("/").at(-1) ?? "";
          return (
            <li key={link.href} className="flex">
              <ComponentCard
                name={slug}
                title={link.title}
                description={UTILITY_DESCRIPTIONS[slug] ?? ""}
                href={link.href}
              />
            </li>
          );
        })}
    </ul>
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
  ComponentGrid,
  Releases,
  ThemeList,
  UtilityGrid,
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
