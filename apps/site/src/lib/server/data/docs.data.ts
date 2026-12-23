import "server-only";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import GithubSlugger from "github-slugger";
import { parse as parseYaml } from "yaml";
import { compileMdx } from "@/lib/server/utils/mdx.utils";
import { DOCS_GROUPS, INTRODUCTION } from "@/lib/data";
import { getComponentsInTier } from "@/lib/server/data/registry.data";
import type { DocsGroup, DocsLink, Heading } from "@/lib/types";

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
  description: string;
  /** The description as plain text, for metadata, which can't show code. */
  summary: string;
  /** Wide, with no On this page, as Fumadocs' `full` pages are. */
  full: boolean;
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

/** The ## and ### headings, with the ids rehype-slug gives them. */
export function getHeadings(source: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  for (const match of stripCode(source).matchAll(/^(#{2,3})\s+(.+?)\s*$/gm)) {
    const [, hashes = "", raw = ""] = match;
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

const slugOf = (href: string) => href.replace(/^\/docs\/?/, "");

/** A docs page's address as the sidebar writes it, "/docs" for the introduction. */
export const toDocsHref = (slug: string) => (slug ? `/docs/${slug}` : "/docs");

/** A docs link points at a page that exists, or leaves the docs. */
function isLive(link: DocsLink, slugs: Set<string>): boolean {
  if (link.external || !link.href.startsWith("/docs")) return true;
  return slugs.has(slugOf(link.href));
}

function pruneLinks(links: DocsLink[], slugs: Set<string>): DocsLink[] {
  return links.flatMap((link) => {
    const children = link.children ? pruneLinks(link.children, slugs) : [];
    if (!isLive(link, slugs) && children.length === 0) return [];
    return [{ ...link, children: children.length ? children : undefined }];
  });
}

/* A tier's group lists its components from the registry, after its overview. */
function withComponentLinks(group: DocsGroup): DocsLink[] {
  if (group.id !== "base" && group.id !== "components") return group.links;
  return [
    ...group.links,
    ...getComponentsInTier(group.id).map((entry) => ({
      title: entry.title,
      href: `/docs/${entry.tier}/${entry.name}`,
    })),
  ];
}

/** The sidebar as a reader sees it: only pages that exist, and no empty groups. */
export function getLiveNav(): {
  introduction: DocsLink | null;
  groups: DocsGroup[];
} {
  const slugs = new Set(listDocsSlugs());
  return {
    introduction: isLive(INTRODUCTION, slugs) ? INTRODUCTION : null,
    groups: DOCS_GROUPS.map((group) => ({
      ...group,
      links: pruneLinks(withComponentLinks(group), slugs),
    })).filter((group) => group.links.length > 0),
  };
}

export interface PagePlace {
  group: DocsGroup | null;
  parent: DocsLink | null;
  previous: DocsLink | null;
  next: DocsLink | null;
}

/** Where a page sits in the sidebar: its group, its parent page, and its neighbors in reading order. */
export function getPagePlace(href: string): PagePlace {
  const { introduction, groups } = getLiveNav();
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
