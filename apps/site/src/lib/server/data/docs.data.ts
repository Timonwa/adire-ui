import "server-only";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import GithubSlugger from "github-slugger";
import { parse as parseYaml } from "yaml";
import { compileMdx } from "@/lib/server/utils/mdx.utils";
import { listThemes } from "@/lib/server/data/themes.data";
import type { DocsGroup, DocsLink, DocsNav, Heading } from "@/lib/types";
import { getSidebar } from "@/lib/utils/nav.utils";

export type { Heading };

/* Read from the app's folder: next dev and next build both run there. Docs pages live under
   /docs; a few pages of the same kind (the components index, the changelog) sit at the root. */
const CONTENT_DIR = join(process.cwd(), "content/docs");
const PAGES_DIR = join(process.cwd(), "content/pages");

export interface DocsPageSource {
  /** The page's path under /docs, "" for the introduction. */
  slug: string;
  /** The file under content/, for "Edit this page on GitHub". */
  file: string;
  title: string;
  sidebarTitle: string;
  description: string;
  /** The description as plain text, for metadata, which can't show code. */
  summary: string;
  /** Wide, with no On this page, as Fumadocs' `full` pages are. */
  full: boolean;
  /** In a folder its meta.json marks unlisted: reachable by link only, kept out of the sidebar, search and sitemap. */
  unlisted: boolean;
  /** The MDX after its frontmatter, for the compiler. */
  body: string;
  /** The page as plain Markdown, for Copy page and the /markdown copies. */
  markdown: string;
  headings: Heading[];
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const toSlug = (file: string) =>
  file.replace(/\.mdx$/, "").replace(/(^|\/)index$/, "");

/** Every docs page written so far, as its slug under /docs. */
export function listDocsSlugs(): string[] {
  return walk(CONTENT_DIR)
    .filter((path) => path.endsWith(".mdx"))
    .map((path) => toSlug(relative(CONTENT_DIR, path).split("\\").join("/")));
}

function findFile(dir: string, slug: string): string | null {
  for (const file of slug
    ? [`${slug}.mdx`, `${slug}/index.mdx`]
    : ["index.mdx"]) {
    try {
      if (statSync(join(dir, file)).isFile()) return file;
    } catch {
      /* Not this one; try the next form. */
    }
  }
  return null;
}

/* Code fences can hold lines that start with "#", so they're skipped before reading headings. */
function stripCode(source: string): string {
  return source.replace(/^```[\s\S]*?^```/gm, "");
}

/* A docs block that renders its own headings lists them here, under the id it gives each,
   so On this page shows them where the block's tag sits. */
const BLOCK_HEADINGS: Record<string, () => Heading[]> = {
  ThemeList: () =>
    listThemes().map((theme) => ({
      id: theme.name,
      title: theme.title,
      level: 2,
    })),
};

/** The ## and ### headings, with the ids rehype-slug gives them, and those of blocks that render their own. */
export function getHeadings(source: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  for (const match of stripCode(source).matchAll(
    /^(?:(#{2,3})\s+(.+?)|<([A-Z]\w*)\b[^\n]*?\/>)\s*$/gm,
  )) {
    const [, hashes = "", raw = "", block] = match;
    if (block) {
      for (const heading of BLOCK_HEADINGS[block]?.() ?? [])
        headings.push({ ...heading, id: slugger.slug(heading.id) });
      continue;
    }
    const title = raw.replace(/`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    headings.push({
      id: slugger.slug(title),
      title,
      level: hashes.length === 2 ? 2 : 3,
    });
  }
  return headings;
}

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n?/;

interface Frontmatter {
  title: string;
  /** A shorter label for the sidebar, such as "Overview". */
  sidebarTitle: string;
  description: string;
  full: boolean;
}

/* Each page declares its title and description once, in its frontmatter, as Fumadocs pages do. */
function splitFrontmatter(source: string): {
  data: Frontmatter;
  body: string;
} {
  const match = source.match(FRONTMATTER);
  const raw: unknown = match?.[1] ? parseYaml(match[1]) : {};
  const fields =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    data: {
      title: typeof fields.title === "string" ? fields.title : "",
      sidebarTitle:
        typeof fields.sidebarTitle === "string" ? fields.sidebarTitle : "",
      description:
        typeof fields.description === "string" ? fields.description : "",
      full: fields.full === true,
    },
    body: match ? source.slice(match[0].length) : source,
  };
}

/* A line that is only a component's tag, such as <Steps> or <Callout type="note">. */
const TAG_LINE = /^[ \t]*<\/?[A-Z][^\n]*?\/?>[ \t]*$/gm;

/** The page as plain Markdown: the components' tags carry no meaning without the page. */
export function toMarkdown(body: string): string {
  return body
    .replace(TAG_LINE, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .concat("\n");
}

function readPage(
  dir: string,
  folder: string,
  slug: string,
): DocsPageSource | null {
  const file = findFile(dir, slug);
  if (!file) return null;
  const { data, body } = splitFrontmatter(
    readFileSync(join(dir, file), "utf8"),
  );
  return {
    slug,
    file: `${folder}/${file}`,
    unlisted: dir === CONTENT_DIR && isUnlisted(slug),
    ...data,
    summary: data.description.replace(/`/g, ""),
    body,
    markdown: toMarkdown(body),
    headings: getHeadings(body),
  };
}

/** A page under /docs by its slug, "" for the introduction. */
export function getDocsPageSource(slug: string): DocsPageSource | null {
  return readPage(CONTENT_DIR, "docs", slug);
}

/** A page's MDX, compiled into the component its renderer draws. */
export function getDocsPageContent(source: DocsPageSource) {
  return compileMdx(source.body);
}

/** A page at the site's root, such as "components" or "changelog". */
export function getRootPageSource(slug: string): DocsPageSource | null {
  return readPage(PAGES_DIR, "pages", slug);
}

/** A docs page's address as the sidebar writes it, "/docs" for the introduction. */
export const toDocsHref = (slug: string) => (slug ? `/docs/${slug}` : "/docs");

/* Each folder's meta.json orders its sidebar, as in Fumadocs: "title" names the group and
   "pages" lists files and folders by name, "..." for the rest, "[Text](url)" for a link,
   and "external:[Text](url)" for one that leaves the site. "unlisted": true keeps a folder's
   pages out of the sidebar, search, the sitemap and llms.txt, for pages shared by link only. */
interface Meta {
  title?: string;
  pages?: string[];
  unlisted?: boolean;
}

const LINK_ENTRY = /^(external:)?\[([^\]]+)\]\(([^)]+)\)$/;

function readMeta(slug: string): Meta {
  try {
    return JSON.parse(
      readFileSync(join(CONTENT_DIR, slug, "meta.json"), "utf8"),
    ) as Meta;
  } catch {
    return {};
  }
}

/* The unlisted folder a page sits in, if any. */
function findUnlistedFolder(slug: string): string | null {
  const parts = slug.split("/");
  for (let depth = 1; depth <= parts.length; depth++) {
    const folder = parts.slice(0, depth).join("/");
    if (readMeta(folder).unlisted === true) return folder;
  }
  return null;
}

/** Whether a docs page is shared by link only, from its folder's meta.json. */
export const isUnlisted = (slug: string) =>
  slug !== "" && findUnlistedFolder(slug) !== null;

/* Slugs always join with /, whatever the platform's paths use. */
const joinSlug = (folder: string, entry: string) =>
  folder ? `${folder}/${entry}` : entry;

function isFolder(slug: string): boolean {
  try {
    return statSync(join(CONTENT_DIR, slug)).isDirectory();
  } catch {
    return false;
  }
}

/* A folder's pages and subfolders by name, as meta.json writes them. */
function listEntries(slug: string): string[] {
  return readdirSync(join(CONTENT_DIR, slug)).flatMap((entry) => {
    if (entry.endsWith(".mdx")) return [entry.replace(/\.mdx$/, "")];
    return isFolder(joinSlug(slug, entry)) ? [entry] : [];
  });
}

/* The sidebar's label: the page's sidebarTitle, or its title. */
function getSidebarTitle(slug: string): string {
  const file = findFile(CONTENT_DIR, slug);
  if (!file) {
    throw new Error(
      `content/docs/${slug || "index"}: a folder in the sidebar needs an index.mdx`,
    );
  }
  const { data } = splitFrontmatter(
    readFileSync(join(CONTENT_DIR, file), "utf8"),
  );
  return data.sidebarTitle || data.title;
}

function toLink(folder: string, entry: string): DocsLink {
  const slug = entry === "index" ? folder : joinSlug(folder, entry);
  const href = toDocsHref(slug);
  if (entry === "index" || !isFolder(slug)) {
    return { title: getSidebarTitle(slug), href };
  }
  /* A folder inside a group is one link, its index, with its pages under it. */
  const children = getFolderLinks(slug).filter((link) => link.href !== href);
  return {
    title: getSidebarTitle(slug),
    href,
    children: children.length > 0 ? children : undefined,
  };
}

function getFolderLinks(folder: string): DocsLink[] {
  const entries = listEntries(folder);
  const pages = readMeta(folder).pages ?? ["index", "..."];
  const listed = new Set(pages);
  return pages.flatMap((entry): DocsLink[] => {
    if (entry === "...") {
      return entries
        .filter((name) => name !== "index" && !listed.has(name))
        .map((name) => toLink(folder, name))
        .sort((a, b) => a.title.localeCompare(b.title));
    }
    const link = entry.match(LINK_ENTRY);
    if (link?.[2] && link[3]) {
      return [
        {
          title: link[2],
          href: link[3],
          ...(link[1] ? { external: true } : {}),
        },
      ];
    }
    if (!entries.includes(entry)) {
      throw new Error(
        `content/docs/${folder}/meta.json lists "${entry}", which isn't a page or folder there`,
      );
    }
    return [toLink(folder, entry)];
  });
}

/** A folder's pages other than its index, in its meta.json's order: the entry points of an unlisted folder, which has no sidebar. */
export function getFolderPages(folder: string): DocsLink[] {
  return getFolderLinks(folder).filter(
    (link) => !link.external && link.href !== toDocsHref(folder),
  );
}

/** The sidebar, from the meta.json files: the root's lists the introduction and the groups in order. */
export function getDocsNav(): DocsNav {
  let introduction: DocsLink | null = null;
  const groups: DocsGroup[] = [];
  for (const entry of readMeta("").pages ?? []) {
    if (entry === "index") {
      introduction = { title: getSidebarTitle(""), href: "/docs" };
    } else if (isFolder(entry)) {
      if (readMeta(entry).unlisted) {
        throw new Error(
          `content/docs/meta.json lists "${entry}", whose meta.json marks it unlisted`,
        );
      }
      groups.push({
        id: entry,
        title: readMeta(entry).title ?? entry,
        links: getFolderLinks(entry),
      });
    } else {
      throw new Error(
        `content/docs/meta.json lists "${entry}"; the root holds the index and the groups' folders`,
      );
    }
  }
  return { introduction, groups };
}

export interface PagePlace {
  group: DocsGroup | null;
  parent: DocsLink | null;
  previous: DocsLink | null;
  next: DocsLink | null;
}

/** Where a page sits in the sidebar: its group, its parent page, and its neighbors in reading order. */
export function getPagePlace(href: string): PagePlace {
  /* An unlisted folder is its own small group: its pages lead to each other, not into the sidebar's. */
  const unlisted = findUnlistedFolder(href.replace(/^\/docs\/?/, ""));
  const { introduction, groups } = unlisted
    ? {
        introduction: null,
        groups: [
          {
            id: unlisted,
            title: readMeta(unlisted).title ?? unlisted,
            links: getFolderLinks(unlisted),
          },
        ],
      }
    : getSidebar(getDocsNav(), href);
  const order: {
    link: DocsLink;
    group: DocsGroup | null;
    parent: DocsLink | null;
  }[] = introduction ? [{ link: introduction, group: null, parent: null }] : [];
  for (const group of groups) {
    for (const link of group.links) {
      order.push({ link, group, parent: null });
      for (const child of link.children ?? []) {
        order.push({ link: child, group, parent: link });
      }
    }
  }
  const pages = order.filter(({ link }) => !link.external);
  const index = pages.findIndex(({ link }) => link.href === href);
  const here = pages[index];
  return {
    group: here?.group ?? null,
    parent: here?.parent ?? null,
    previous: index > 0 ? (pages[index - 1]?.link ?? null) : null,
    next: index >= 0 ? (pages[index + 1]?.link ?? null) : null,
  };
}
