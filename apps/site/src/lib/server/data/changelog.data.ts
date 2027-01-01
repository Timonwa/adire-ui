import "server-only";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Release, ReleaseGroup, ReleasePackage } from "@/lib/types";

const ROOT = join(process.cwd(), "../..");

/* The changelogs Changesets writes when a version PR merges. */
const PACKAGES: { pkg: ReleasePackage; name: string; file: string }[] = [
  { pkg: "cli", name: "adire-ui", file: "packages/cli/CHANGELOG.md" },
  {
    pkg: "ui",
    name: "adire-ui-registry",
    file: "packages/registry/CHANGELOG.md",
  },
];

/* The day the version's heading entered the file; null where git history isn't there, as in a shallow clone. */
function readDate(file: string, version: string): string | null {
  try {
    const out = execFileSync(
      "git",
      [
        "log",
        "--diff-filter=AM",
        "-S",
        `## ${version}`,
        "--format=%cs",
        "--",
        file,
      ],
      { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    return out.split("\n").at(-1) || null;
  } catch {
    return null;
  }
}

/* An item loses what Changesets puts before its text: a commit hash, or links to the pull
   request, the commit and its author. A wrapped line joins the item above, and a point
   under an item keeps a line of its own. */
function parseGroups(body: string): ReleaseGroup[] {
  const groups: ReleaseGroup[] = [];
  let current: ReleaseGroup | null = null;
  for (const line of body.split("\n")) {
    const heading = line.match(/^### (.+)$/);
    if (heading?.[1]) {
      current = {
        title: heading[1].replace(/ Changes$/, " changes"),
        items: [],
      };
      groups.push(current);
      continue;
    }
    const item = line.match(
      /^- +(?:[0-9a-f]{7,}: |\[(?:#\d+|`[0-9a-f]+`)\]\(.*?! - )?(.+)$/,
    );
    if (item?.[1] && current) {
      current.items.push(item[1].trim());
    } else if (/^\s+\S/.test(line) && current && current.items.length > 0) {
      const last = current.items.length - 1;
      const joint = /^\s+- /.test(line) ? "\n" : " ";
      current.items[last] = `${current.items[last]}${joint}${line.trim()}`;
    }
  }
  return groups.filter((group) => group.items.length > 0);
}

/** One package's CHANGELOG.md as releases; `dateOf` finds each version's day. */
export function parseChangelog(
  source: string,
  pkg: ReleasePackage,
  name: string,
  dateOf: (version: string) => string | null = () => null,
): Release[] {
  return source
    .split(/^## /m)
    .slice(1)
    .flatMap((chunk): Release[] => {
      const [version = "", ...rest] = chunk.split("\n");
      const trimmed = version.trim();
      if (!/^\d+\.\d+\.\d+/.test(trimmed)) return [];
      return [
        {
          id: `${name}-${trimmed}`.replace(/\./g, "-"),
          pkg,
          name: `${name} ${trimmed}`,
          version: trimmed,
          date: dateOf(trimmed),
          groups: parseGroups(rest.join("\n")),
        },
      ];
    });
}

/** Every release of the CLI and the components, newest first. */
export function getReleases(): Release[] {
  const releases = PACKAGES.flatMap(({ pkg, name, file }) => {
    const path = join(ROOT, file);
    if (!existsSync(path)) return [];
    return parseChangelog(readFileSync(path, "utf8"), pkg, name, (version) =>
      readDate(file, version),
    );
  });
  return releases.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

/** Every release as plain Markdown, for the changelog's Copy page and /markdown/changelog.md. */
export function getReleasesMarkdown(): string {
  return [
    ...getReleases().map((release) =>
      [
        `## ${release.name}${release.date ? ` (${release.date})` : ""}`,
        ...release.groups.map(
          (group) =>
            `### ${group.title}\n\n${group.items.map((item) => `- ${item.replaceAll("\n", "\n  ")}`).join("\n")}`,
        ),
      ].join("\n\n"),
    ),
  ]
    .join("\n\n")
    .concat("\n");
}
