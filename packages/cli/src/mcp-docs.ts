import { readUrl } from "./http.js";
import { ToolError, type Json, type Tool } from "./mcp-tool.js";

const WEBSITE = "https://www.adire-ui.com";

/* Past this a page is long enough that its sections are worth choosing from. */
const LONG_PAGE = 12_000;

interface Page {
  page: string;
  title: string;
  about: string;
}

async function read(url: string): Promise<string | null> {
  let response: Awaited<ReturnType<typeof readUrl>>;
  try {
    response = await readUrl(url);
  } catch {
    throw new ToolError(
      `Couldn't reach ${url}. Check the connection, then try again.`,
    );
  }
  if (response.status === 404) return null;
  if (!response.ok)
    throw new ToolError(`${url} answered ${response.status}. Try again later.`);
  return response.text;
}

/** The docs pages llms.txt lists, each with its path under /docs. */
export function parsePages(text: string): Page[] {
  return [
    ...text.matchAll(/^- \[(.+?)\]\(\S*?\/markdown\/(\S+?)\.md\): (.*)$/gm),
  ].map(([, title = "", page = "", about = ""]) => ({ page, title, about }));
}

interface Section {
  heading: string;
  level: number;
  text: string;
}

/** A page's sections, each with the ones under it; a # in a code block isn't a heading. */
export function splitSections(markdown: string): Section[] {
  const lines = markdown.split("\n");
  const starts: { heading: string; level: number; line: number }[] = [];
  let fence: string | null = null;
  lines.forEach((text, line) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(text)?.[1];
    if (mark) {
      if (!fence) fence = mark;
      else if (mark.startsWith(fence)) fence = null;
      return;
    }
    const heading = fence ? null : /^(#{2,3})\s+(.+?)\s*$/.exec(text);
    if (heading?.[1] && heading[2])
      starts.push({ heading: heading[2], level: heading[1].length, line });
  });
  return starts.map(({ heading, level, line }, index) => {
    const end = starts.slice(index + 1).find((next) => next.level <= level);
    return {
      heading,
      level,
      text: lines.slice(line, end?.line).join("\n").trim(),
    };
  });
}

/* A page as people give it: a path under /docs, or its whole address. */
const toSlug = (page: string): string =>
  page
    .replace(/^https?:\/\/[^/]+/, "")
    .replace(/[#?].*$/, "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/^(docs|markdown)(\/|$)/, "")
    .replace(/\.md$/, "") || "index";

const plain = (text: string) => text.replace(/[`*]/g, "").toLowerCase().trim();

export const getDocs: Tool = {
  name: "get_docs",
  title: "Read Adire UI's docs",
  description:
    "Adire UI's documentation: setting up, connecting a router, theming, dark mode, forms, tables, and every component and command. Call it with nothing for the list of pages, then with a page. A long page comes back as its sections to choose from.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "List only the pages about these words, such as router",
      },
      page: {
        type: "string",
        description:
          "The page to read, as the list names it, such as get-started/installation",
      },
      section: {
        type: "string",
        description: "Only the part of that page under this heading",
      },
    },
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, openWorldHint: true },
  async run(options, args): Promise<Json> {
    const website = options.website ?? WEBSITE;
    if (typeof args.page !== "string") {
      if (args.section !== undefined)
        throw new ToolError('"section" goes with the page it\'s on.');
      const index = await read(`${website}/llms.txt`);
      const pages = parsePages(index ?? "");
      if (pages.length === 0)
        throw new ToolError(`There's no list of docs pages at ${website}.`);
      const words =
        typeof args.query === "string"
          ? plain(args.query).split(/\s+/).filter(Boolean)
          : [];
      /* The pages with the most of the words, and a guide to the thing before one that mentions it. */
      const scored = pages.map((page) => {
        const title = plain(page.title);
        const text = plain(`${page.page} ${page.title} ${page.about}`);
        const count = (within: string) =>
          words.filter((word) => within.includes(word)).length;
        return {
          page,
          hits: count(text),
          share: count(title) / title.split(/\s+/).length,
        };
      });
      const most = Math.max(...scored.map(({ hits }) => hits));
      const found = scored
        .filter(({ hits }) => words.length === 0 || (hits > 0 && hits === most))
        .sort((a, b) => b.share - a.share)
        .map(({ page }) => page);
      if (found.length === 0)
        throw new ToolError(
          `No docs page is about "${String(args.query)}". Try one word, or call get_docs with nothing for every page.`,
        );
      return found.map((page) => ({ ...page }));
    }

    const slug = toSlug(args.page);
    const url = `${website}/docs/${slug === "index" ? "" : `${slug}/`}`;
    const markdown = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(slug)
      ? await read(`${website}/markdown/${slug}.md`)
      : null;
    if (markdown === null)
      throw new ToolError(
        `There's no docs page "${args.page}". Call get_docs with nothing for the list.`,
      );
    const sections = splitSections(markdown);
    const headings = sections.map(({ heading }) => heading);
    if (typeof args.section === "string") {
      const wanted = plain(args.section);
      const section =
        sections.find(({ heading }) => plain(heading) === wanted) ??
        sections.find(({ heading }) => plain(heading).includes(wanted));
      if (!section)
        throw new ToolError(
          `${slug} has no section "${args.section}". Its sections: ${headings.join("; ")}.`,
        );
      return { page: slug, url, text: section.text };
    }
    if (markdown.length <= LONG_PAGE || sections.length === 0)
      return { page: slug, url, text: markdown };
    return {
      page: slug,
      url,
      text: markdown.slice(0, markdown.indexOf(sections[0]!.text)).trim(),
      sections: headings,
      next: "This page is long. Call get_docs again with this page and the section you need.",
    };
  },
};
