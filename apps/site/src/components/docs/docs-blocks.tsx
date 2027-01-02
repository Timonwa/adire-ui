import type { MDXComponents } from "mdx/types";
import { ListItem } from "@/ui/base/list";
import { ArticleCard, ArticleGrid } from "@/ui/blocks/ArticleCard";
import { CardGrid } from "@/ui/blocks/CardGrid";
import {
  getDocsPageSource,
  getFolderPages,
  getExports,
  getFileExports,
  getInstallDetails,
  getProps,
  getRootElements,
  getSlots,
  resolveBlockItem,
  takesOtherProps,
} from "@/lib/server";
import { ComponentExports } from "@/components/docs/ComponentExports";
import { ComponentInstall } from "@/components/docs/ComponentInstall";
import { ComponentProps } from "@/components/docs/ComponentProps";
import { ComponentSlots } from "@/components/docs/ComponentSlots";
import { ThemeList } from "@/components/docs/ThemeList";
import { ThemeValues } from "@/components/docs/ThemeValues";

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

/** Blocks any page may use: data the site reads from the registries. */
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
  ThemeList,
  ThemeValues,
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
  PropsTable: ({
    item,
    component,
  }: ItemBlockProps & {
    /** Another component the item's file exports, such as "CardHeader"; the item's main one without it. */
    component?: string;
  }) => {
    const entry = resolveBlockItem(item);
    return (
      <ComponentProps
        title={component ?? entry.title}
        props={getProps(entry, component)}
        elements={getRootElements(entry, component)}
        takesOtherProps={takesOtherProps(entry, component)}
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
