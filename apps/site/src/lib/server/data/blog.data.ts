import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { getHeadings } from "@/lib/server/data/docs.data";
import { getLastModified } from "@/lib/server/data/last-updated.data";
import { compileMdx } from "@/lib/server/utils/mdx.utils";
import {
  BLOG_CATEGORIES,
  isBlogCategory,
  type BlogCategory,
} from "@/lib/constants";
import type { BlogAuthor, BlogPost } from "@/lib/types";

const BLOG_DIR = join(process.cwd(), "content/blog");
const FRONTMATTER = /^---\n([\s\S]*?)\n---\n?/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?$/;

const isText = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

function readAuthors(): Map<string, BlogAuthor> {
  const file = join(BLOG_DIR, "authors.json");
  const entries: unknown = existsSync(file)
    ? JSON.parse(readFileSync(file, "utf8"))
    : [];
  if (!Array.isArray(entries))
    throw new Error("content/blog/authors.json must hold a list");
  return new Map(
    entries.map((entry: Record<string, unknown>, index) => {
      for (const key of ["id", "name", "x", "image"] as const)
        if (!isText(entry[key]))
          throw new Error(
            `content/blog/authors.json, entry ${index + 1}, needs a "${key}"`,
          );
      const author = entry as unknown as BlogAuthor;
      /* Photos live in the repo, so nobody outside it can change one. */
      if (
        !author.image.startsWith("/blog/authors/") ||
        !existsSync(join(process.cwd(), "public", author.image))
      )
        throw new Error(
          `content/blog/authors.json, entry ${index + 1}: "image" must be a photo in public/blog/authors/`,
        );
      return [author.id, author];
    }),
  );
}

function readPost(file: string, authors: Map<string, BlogAuthor>): BlogPost {
  const source = readFileSync(join(BLOG_DIR, file), "utf8");
  const match = source.match(FRONTMATTER);
  const raw: unknown = match?.[1] ? parseYaml(match[1]) : {};
  const fields = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const where = `content/blog/${file}`;
  for (const key of ["title", "description", "author"] as const)
    if (!isText(fields[key]))
      throw new Error(`${where} needs a "${key}" in its frontmatter`);
  /* YAML reads an unquoted 2027-01-12 as a Date; either form is fine. */
  const date =
    fields.date instanceof Date
      ? fields.date.toISOString().slice(0, 10)
      : fields.date;
  if (typeof date !== "string" || !DATE.test(date))
    throw new Error(`${where} needs a "date" written as YYYY-MM-DD`);
  const author = authors.get(fields.author as string);
  if (!author)
    throw new Error(
      `${where} names the author "${String(fields.author)}", who isn't in content/blog/authors.json`,
    );
  if (!isBlogCategory(fields.category))
    throw new Error(
      `${where} needs a "category", one of ${BLOG_CATEGORIES.join(", ")}`,
    );
  /* A release names its version as a second badge; nothing else has two. */
  const version = fields.version;
  if (version !== undefined && fields.category !== "release")
    throw new Error(`${where} has a "version", which only a release can have`);
  if (version !== undefined && !(isText(version) && SEMVER.test(version)))
    throw new Error(`${where}'s "version" must read like 0.2.0`);
  const body = match ? source.slice(match[0].length) : source;
  return {
    slug: file.replace(/\.mdx$/, ""),
    title: fields.title as string,
    description: fields.description as string,
    date,
    author,
    category: fields.category,
    ...(version !== undefined && { version }),
    /* About 200 words a minute, the usual figure for reading on screen; at least one minute. */
    readingMinutes: Math.max(
      1,
      Math.round(body.split(/\s+/).filter(Boolean).length / 200),
    ),
    headings: getHeadings(body),
    body,
  };
}

export function listPosts(category?: BlogCategory): BlogPost[] {
  if (!existsSync(BLOG_DIR)) return [];
  const authors = readAuthors();
  const posts = readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => readPost(file, authors))
    .sort((a, b) => b.date.localeCompare(a.date));
  return category ? posts.filter((post) => post.category === category) : posts;
}

/* Only the categories that have a post, so the filter never leads to an empty list. */
export function listCategories(): BlogCategory[] {
  const used = new Set(listPosts().map((post) => post.category));
  return BLOG_CATEGORIES.filter((category) => used.has(category));
}

export function getPost(slug: string): BlogPost | null {
  return listPosts().find((post) => post.slug === slug) ?? null;
}

/* A post finished before its publishing day can't have changed before it. */
export function getPostLastModified(post: BlogPost): string {
  const modified = getLastModified(`blog/${post.slug}.mdx`);
  return modified && modified.slice(0, 10) > post.date ? modified : post.date;
}

export function getPostContent(post: BlogPost) {
  return compileMdx(post.body);
}
