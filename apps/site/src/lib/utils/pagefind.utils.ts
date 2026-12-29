/** The sections search groups results under, in the order they're listed. */
export const SEARCH_SECTIONS = ["Docs", "Components", "CLI", "Guides"] as const;
export type SearchSection = (typeof SEARCH_SECTIONS)[number];

export interface SearchResult {
  id: string;
  url: string;
  title: string;
  /** Pagefind's excerpt, with the matched words already wrapped in <mark>. */
  excerpt: string;
  section: SearchSection;
  group: string;
}

interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: Record<string, string | undefined>;
  filters: Record<string, string[] | undefined>;
}

export interface Pagefind {
  search: (query: string) => Promise<{
    results: { id: string; data: () => Promise<PagefindResultData> }[];
  }>;
}

function isPagefind(value: unknown): value is Pagefind {
  return (
    typeof value === "object" &&
    value !== null &&
    "search" in value &&
    typeof value.search === "function"
  );
}

function isSection(value: string | undefined): value is SearchSection {
  return SEARCH_SECTIONS.some((section) => section === value);
}

/* The index is written by `pagefind --site out` after the static build, so it exists
   only in the built site; next dev has none to load. */
export async function loadPagefind(): Promise<Pagefind | null> {
  try {
    const url = "/pagefind/pagefind.js";
    const loaded: unknown = await import(
      /* webpackIgnore: true */ /* turbopackIgnore: true */ url
    );
    return isPagefind(loaded) ? loaded : null;
  } catch {
    return null;
  }
}

export async function toResult(
  id: string,
  data: () => Promise<PagefindResultData>,
): Promise<SearchResult> {
  const page = await data();
  const section = page.filters.section?.[0];
  return {
    id,
    url: page.url,
    title: page.meta.title ?? page.url,
    excerpt: page.excerpt,
    section: isSection(section) ? section : "Docs",
    group: page.filters.group?.[0] ?? "",
  };
}
