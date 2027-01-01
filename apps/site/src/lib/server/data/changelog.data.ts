import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { getGitHubHeaders } from "@/lib/server/data/github.data";
import type { Release, ReleaseGroup, ReleasePackage } from "@/lib/types";

const RELEASES_API_URL =
  "https://api.github.com/repos/Timonwa/adire-ui/releases";
/* GitHub's most for one request. */
const RELEASES_PER_PAGE = 100;

/* Sample releases for previewing the page before there are real ones. Git ignores the file,
   and only the dev server reads it, so neither a commit nor a build can carry it. */
const SAMPLE_FILE = join(
  process.cwd(),
  "content/examples/changelog.sample.json",
);

/* The packages whose releases the changelog shows, by the name each tag starts with. */
const PACKAGES: Partial<Record<string, ReleasePackage>> = {
  "adire-ui": "cli",
  "adire-ui-registry": "ui",
};

/* An item loses what Changesets puts before its text: a commit hash, or links to the pull
   request, the commit and its author. A wrapped line joins the item above, and a point
   under an item keeps a line of its own. Text above the first heading has no title. */
function parseGroups(body: string): ReleaseGroup[] {
  const intro: ReleaseGroup = { title: "", items: [] };
  const groups = [intro];
  let current = intro;
  let isNewParagraph = true;
  /* Notes edited on GitHub come back with Windows line endings. */
  for (const line of body.split(/\r?\n/)) {
    if (line.trim() === "") {
      isNewParagraph = true;
      continue;
    }
    const startsParagraph = isNewParagraph;
    isNewParagraph = false;
    const heading = line.match(/^#{1,6} (.+)$/);
    if (heading?.[1]) {
      current = {
        title: heading[1].replace(/ Changes$/, " changes"),
        items: [],
      };
      groups.push(current);
      isNewParagraph = true;
      continue;
    }
    const item = line.match(
      /^[-*] +(?:[0-9a-f]{7,}: |\[(?:#\d+|`[0-9a-f]+`)\]\(.*?! - )?(.+)$/,
    );
    const isIndented = /^\s/.test(line);
    const last = current.items.length - 1;
    if (item?.[1]) {
      current.items.push(item[1].trim());
    } else if (last < 0 || (startsParagraph && !isIndented)) {
      current.items.push(line.trim());
    } else {
      const point = line.match(/^\s+[-*] +(.+)$/);
      current.items[last] += point ? `\n- ${point[1]}` : ` ${line.trim()}`;
    }
  }
  return groups.filter((group) => group.items.length > 0);
}

function toRelease(entry: unknown): Release | null {
  if (typeof entry !== "object" || entry === null) return null;
  const { tag_name, body, published_at, draft } = entry as Record<
    string,
    unknown
  >;
  if (typeof tag_name !== "string" || draft === true) return null;
  const [, name = "", version = ""] = tag_name.match(/^(.+)@(\d.*)$/) ?? [];
  const pkg = PACKAGES[name];
  if (!pkg) return null;
  return {
    id: `${name}-${version}`.replace(/\./g, "-"),
    pkg,
    name: `${name} ${version}`,
    version,
    date: typeof published_at === "string" ? published_at.slice(0, 10) : null,
    groups: parseGroups(typeof body === "string" ? body : ""),
  };
}

/** GitHub's list of releases as the changelog shows them, newest first. */
export function parseReleases(entries: unknown): Release[] {
  if (!Array.isArray(entries)) return [];
  return entries
    .map(toRelease)
    .filter((release) => release !== null)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

async function fetchReleasePage(page: number): Promise<unknown[]> {
  const response = await fetch(
    `${RELEASES_API_URL}?per_page=${RELEASES_PER_PAGE}&page=${page}`,
    { headers: getGitHubHeaders(), next: { revalidate: 3600 } },
  );
  const entries: unknown = await response.json();
  if (!response.ok || !Array.isArray(entries))
    throw new Error(`GitHub answered ${response.status} for the releases`);
  return entries as unknown[];
}

/** Every release on GitHub when the site is built, newest first. */
export async function fetchReleases(): Promise<Release[]> {
  if (process.env.NODE_ENV === "development" && existsSync(SAMPLE_FILE))
    return JSON.parse(readFileSync(SAMPLE_FILE, "utf8")) as Release[];
  const entries: unknown[] = [];
  try {
    for (let page = 1; ; page++) {
      const batch = await fetchReleasePage(page);
      entries.push(...batch);
      if (batch.length < RELEASES_PER_PAGE) break;
    }
  } catch (error) {
    /* A failed build leaves the last good site up, where an empty changelog would replace it. */
    if (process.env.VERCEL_ENV === "production") throw error;
  }
  return parseReleases(entries);
}
