import type { MDXComponents } from "mdx/types";
import { Link } from "@/ui/base/link";
import { ListItem } from "@/ui/base/list";
import { EmptyState } from "@/ui/composites/empty-state";
import { ArticleCard, ArticleGrid } from "@/ui/blocks/ArticleCard";
import { CardGrid } from "@/ui/blocks/CardGrid";
import { GITHUB_URL } from "@/lib/config";
import {
  getDocsPageSource,
  getFolderPages,
  getExports,
  getFileExports,
  getInstallDetails,
  getProps,
  getReleases,
  getRootElements,
  getSlots,
  resolveBlockItem,
  takesOtherProps,
} from "@/lib/server";
import { ReleaseList } from "@/components/changelog/ReleaseList";
import { ComponentExports } from "@/components/docs/ComponentExports";
import { ComponentInstall } from "@/components/docs/ComponentInstall";
import { ComponentProps } from "@/components/docs/ComponentProps";
import { ComponentSlots } from "@/components/docs/ComponentSlots";
import { ThemeList } from "@/components/docs/ThemeList";

interface ItemBlockProps {
  /** The registry item, as `npx adire-ui add` takes it: "button" or "@adire-ui-firebase/data-table". */
  item: string;
}

/** A folder's pages as cards, in its meta.json's order, each with its page's own title and description. */
function PageGrid({ folder }: { folder: string }) {
  return (
    <CardGrid
      cards={getFolderPages(folder).map((link) => {
        const slug = link.href.replace(/^\/docs\//, "");
        return {
          name: slug.split("/").at(-1) ?? "",
          title: link.title,
          description: getDocsPageSource(slug)?.summary ?? "",
          href: link.href,
        };
      })}
    />
  );
}

/** PageGrid for guides: article cards, since a component drawing fits only components. */
function GuideGrid({ folder }: { folder: string }) {
  return (
    <ArticleGrid>
      {getFolderPages(folder).map((link) => (
        <ListItem key={link.href}>
          <ArticleCard
            title={link.title}
            description={
              getDocsPageSource(link.href.replace(/^\/docs\//, ""))?.summary ??
              ""
            }
            href={link.href}
            actionLabel="Read the guide"
          />
        </ListItem>
      ))}
    </ArticleGrid>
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
        <EmptyState
          className="mt-10"
          title="No releases yet"
          description="Each release of the CLI and the components shows here once it's out."
        />
      )}
      <p className="mt-8 text-sm">
        <Link
          external
          variant="underline"
          href={`${GITHUB_URL}/releases`}
          externalIcon={null}
        >
          Every release on GitHub
        </Link>
      </p>
    </div>
  );
}

/** Blocks any page may use: data the site reads from the registries and the changelogs. */
export const DOCS_BLOCKS: MDXComponents = {
  /* A utility page's reference: chosen exports of any registry file, read from the code. */
  ExportReference: ({ file, names }: { file: string; names: string }) => (
    <ComponentExports
      fileName={file.split("/").pop() ?? file}
      exports={getFileExports(
        file,
        names.split(",").map((name) => name.trim()),
      )}
      lead={false}
    />
  ),
  GuideGrid,
  PageGrid,
  Releases,
  ThemeList,
  /* A component's blocks name its registry item, as `npx adire-ui add` takes it, like Fumadocs'
     <AutoTypeTable path name />; an unknown item throws, so the build fails on it. */
  Install: ({ item }: ItemBlockProps) => {
    const entry = resolveBlockItem(item);
    return (
      <ComponentInstall
        title={entry.title}
        item={entry.item}
        install={getInstallDetails(entry)}
      />
    );
  },
  PropsTable: ({ item }: ItemBlockProps) => {
    const entry = resolveBlockItem(item);
    return (
      <ComponentProps
        title={entry.title}
        props={getProps(entry)}
        elements={getRootElements(entry)}
        takesOtherProps={takesOtherProps(entry)}
      />
    );
  },
  SlotsTable: ({ item }: ItemBlockProps) => (
    <ComponentSlots slots={getSlots(resolveBlockItem(item))} />
  ),
  TypesAndExports: ({ item }: ItemBlockProps) => {
    const entry = resolveBlockItem(item);
    return (
      <ComponentExports
        fileName={entry.path.split("/").pop() ?? entry.path}
        exports={getExports(entry)}
      />
    );
  },
};
