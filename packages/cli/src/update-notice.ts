import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const LATEST = "https://registry.npmjs.org/-/package/adire-ui/dist-tags";
const DAY = 24 * 60 * 60 * 1000;
/* A command never waits longer than this for npm. */
const TIMEOUT = 1500;

/* Set by the coding agents that run commands for someone, who wouldn't see the notice. */
const AGENTS = [
  "AI_AGENT",
  "CLAUDECODE",
  "CURSOR_AGENT",
  "CODEX_SANDBOX",
  "GEMINI_CLI",
];

export interface NoticeOptions {
  version: string;
  env: NodeJS.ProcessEnv;
  /** Whether a person is reading the output in a terminal. */
  isTerminal: boolean;
  /** Where the last answer is kept. */
  cacheFile?: string;
  now?: number;
  fetchLatest?: () => Promise<string | null>;
}

/** Whether to look at all: only for a person in a terminal who hasn't turned it off. */
export function wantsNotice(
  argv: string[],
  {
    version,
    env,
    isTerminal,
  }: Pick<NoticeOptions, "version" | "env" | "isTerminal">,
): boolean {
  return (
    isTerminal &&
    /* A build from the repo, which npm never published. */
    version !== "0.0.0" &&
    argv.length > 0 &&
    /* The server speaks a protocol to a tool; `mcp add` is run by a person. */
    (argv[0] !== "mcp" || argv[1] === "add") &&
    !argv.some((arg) =>
      ["--yes", "-y", "--no-update-notice", "--version", "-v"].includes(arg),
    ) &&
    /* NO_UPDATE_NOTIFIER is the variable other npm tools read for the same thing. */
    !["CI", "NO_UPDATE_NOTIFIER", ...AGENTS].some((name) => env[name])
  );
}

const parts = (version: string) => {
  const match = version.match(/^(\d+)\.(\d+)\.(\d+)(-.+)?$/);
  return match && [...match.slice(1, 4).map(Number), match[4] ? 0 : 1];
};

/** Whether `latest` is a later release than `current`; a prerelease comes before its release. */
export function isNewer(latest: string, current: string): boolean {
  const [next, now] = [parts(latest), parts(current)];
  if (!next || !now) return false;
  const at = next.findIndex((part, index) => part !== now[index]);
  return at !== -1 && next[at]! > now[at]!;
}

function defaultCacheFile(env: NodeJS.ProcessEnv): string {
  const folder =
    env.XDG_CACHE_HOME || env.LOCALAPPDATA || join(homedir(), ".cache");
  return join(folder, "adire-ui", "latest.json");
}

async function fetchLatestVersion(): Promise<string | null> {
  const response = await fetch(LATEST, {
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) return null;
  const tags = (await response.json()) as { latest?: unknown };
  return typeof tags.latest === "string" ? tags.latest : null;
}

function readCache(
  file: string,
): { checked: number; latest: string | null } | null {
  try {
    const { checked, latest } = JSON.parse(readFileSync(file, "utf8")) as {
      checked?: unknown;
      latest?: unknown;
    };
    return typeof checked === "number"
      ? { checked, latest: typeof latest === "string" ? latest : null }
      : null;
  } catch {
    return null;
  }
}

/** One line naming a newer version on npm, or null. Asks npm at most once a day, and never throws. */
export async function findUpdateNotice({
  version,
  env,
  cacheFile = defaultCacheFile(env),
  now = Date.now(),
  fetchLatest = fetchLatestVersion,
}: Omit<NoticeOptions, "isTerminal">): Promise<string | null> {
  const cached = readCache(cacheFile);
  /* A time ahead of the clock isn't trusted, or it would stop the check until then. */
  const isFresh =
    cached !== null && now >= cached.checked && now - cached.checked < DAY;
  let latest = cached?.latest ?? null;
  if (!isFresh) {
    /* A failed check counts too, so working offline costs the wait once a day, not every time. */
    latest = (await fetchLatest().catch(() => null)) ?? latest;
    try {
      mkdirSync(dirname(cacheFile), { recursive: true });
      writeFileSync(cacheFile, JSON.stringify({ checked: now, latest }));
    } catch {
      /* No place to keep it, so the next command asks again. */
    }
  }
  return latest && isNewer(latest, version)
    ? `Adire UI's CLI ${latest} is out, and this is ${version}. Use it: npx adire-ui@latest`
    : null;
}
