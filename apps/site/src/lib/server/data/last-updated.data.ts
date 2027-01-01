import { execFileSync } from "node:child_process";

/**
 * Each file's last commit date from one `git log` output, read with `--format=%x00%cI
 * --name-only`: newest first, so a file's first appearance is its latest change.
 */
export function parseLastUpdated(log: string): Map<string, string> {
  const dates = new Map<string, string>();
  for (const entry of log.split("\0")) {
    const [date, ...files] = entry.trim().split("\n");
    if (!date) continue;
    for (const file of files) {
      if (file && !dates.has(file)) dates.set(file, date);
    }
  }
  return dates;
}

function git(args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8", stdio: "pipe" });
}

let cache: Map<string, string> | undefined;

/* One `git log` for every page, read once per build. A shallow clone, such as Vercel's
   default, would date every older page to its oldest commit, so it gives no dates at all. */
function readLastUpdated(): Map<string, string> {
  try {
    if (git(["rev-parse", "--is-shallow-repository"]).trim() === "true")
      return new Map();
    return parseLastUpdated(
      git([
        "log",
        "--relative",
        "--format=%x00%cI",
        "--name-only",
        "--",
        "content",
      ]),
    );
  } catch {
    return new Map();
  }
}

export function getLastModified(file: string): string | null {
  cache ??= readLastUpdated();
  return cache.get(`content/${file}`) ?? null;
}

/** The date a page's file last changed in Git, such as "December 28, 2026"; null when Git can't tell. */
export function getLastUpdated(file: string): string | null {
  const date = getLastModified(file);
  return date
    ? new Intl.DateTimeFormat("en-US", {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(date))
    : null;
}
