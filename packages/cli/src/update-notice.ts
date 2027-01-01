import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { detectPackageManager, detectWorkspace } from "./detect.js";
import {
  declaredDependencies,
  type InstallCommand,
  runInstall,
} from "./package-manager.js";
import type { Io } from "./prompt.js";

const LATEST = "https://registry.npmjs.org/-/package/adire-ui/dist-tags";
const DAY = 24 * 60 * 60 * 1000;
/* A command never waits longer than this for npm. */
const TIMEOUT = 1500;

/* Set by the coding agents that run commands for someone, who wouldn't see a question. */
const AGENTS = [
  "AI_AGENT",
  "CLAUDECODE",
  "CURSOR_AGENT",
  "CODEX_SANDBOX",
  "GEMINI_CLI",
];

/** Whether a script, CI or a coding agent runs the command, so an offer has no one to answer it. */
export const isUnattended = (env: NodeJS.ProcessEnv): boolean =>
  ["CI", ...AGENTS].some((name) => env[name]);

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
    argv[0] !== "help" &&
    /* The server speaks a protocol to a tool; `mcp add` is run by a person. */
    (argv[0] !== "mcp" || argv[1] === "add") &&
    !argv.some((arg) =>
      [
        "--yes",
        "-y",
        "--no-update-notice",
        "--version",
        "-v",
        "--help",
        "-h",
      ].includes(arg),
    ) &&
    /* NO_UPDATE_NOTIFIER is the variable other npm tools read for the same thing. */
    !env.NO_UPDATE_NOTIFIER &&
    !isUnattended(env)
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

interface Cache {
  checked: number;
  latest: string | null;
  /** The answer to the question about a version, so it's asked once for each. */
  answer?: { version: string; use: boolean };
}

function readCache(file: string): Cache | null {
  try {
    const { checked, latest, answer } = JSON.parse(
      readFileSync(file, "utf8"),
    ) as {
      checked?: unknown;
      latest?: unknown;
      answer?: { version?: unknown; use?: unknown };
    };
    if (typeof checked !== "number") return null;
    return {
      checked,
      latest: typeof latest === "string" ? latest : null,
      ...(typeof answer?.version === "string" && typeof answer.use === "boolean"
        ? { answer: { version: answer.version, use: answer.use } }
        : {}),
    };
  } catch {
    return null;
  }
}

function writeCache(file: string, cache: Cache): void {
  try {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(cache));
  } catch {
    /* No place to keep it, so the next command asks again. */
  }
}

/** The newer version on npm, or null. Asks npm at most once a day, and never throws. */
export async function findUpdate({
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
    writeCache(cacheFile, {
      checked: now,
      latest,
      ...(cached?.answer ? { answer: cached.answer } : {}),
    });
  }
  return latest && isNewer(latest, version) ? latest : null;
}

/** Runs a program in the terminal and returns its exit code, or null when it can't start. */
type Run = (command: InstallCommand) => number | null;

const runInTerminal: Run = ({ command, args, cwd }) => {
  const isWindows = process.platform === "win32";
  const result = spawnSync(
    command,
    /* npx is a .cmd file on Windows, which needs a shell, and a shell splits on spaces. */
    isWindows ? args.map((arg) => (/\s/.test(arg) ? `"${arg}"` : arg)) : args,
    { cwd, stdio: "inherit", shell: isWindows },
  );
  return result.error ? null : (result.status ?? 1);
};

export interface OfferOptions extends Omit<NoticeOptions, "isTerminal"> {
  argv: string[];
  cwd: string;
  run?: Run;
  install?: (command: InstallCommand) => boolean;
}

/**
 * Asks once for each newer version whether to use it, then hands the command to it.
 * Returns that command's exit code, or null for this version to carry on.
 */
export async function offerUpdate(
  {
    argv,
    cwd,
    run = runInTerminal,
    install = runInstall,
    ...options
  }: OfferOptions,
  io: Io,
): Promise<number | null> {
  const latest = await findUpdate(options);
  if (!latest) return null;
  const file = options.cacheFile ?? defaultCacheFile(options.env);
  const cache = readCache(file);
  const project = findProjectCopy(cwd);
  let use = cache?.answer?.version === latest ? cache.answer.use : null;
  if (use === null) {
    io.log(
      `Adire UI's CLI ${latest} is out, and this is ${options.version}. Your components stay as they are.`,
    );
    use = await io.confirm(
      project ? "Update it in this project?" : "Use the new version?",
    );
    writeCache(file, {
      checked: cache?.checked ?? options.now ?? Date.now(),
      latest,
      answer: { version: latest, use },
    });
    if (use && project && !install(updateCommand(project, latest)))
      io.log(
        `package.json couldn't be updated, so this run uses ${latest} on its own.`,
      );
  }
  if (!use) return null;
  const code = run({
    command: "npx",
    args: ["-y", `adire-ui@${latest}`, ...argv, "--no-update-notice"],
    cwd,
  });
  if (code === null)
    io.log(`npx couldn't start ${latest}, so this runs ${options.version}.`);
  return code;
}

/* The nearest folder up whose package.json lists the CLI. */
function findProjectCopy(cwd: string): string | null {
  for (let dir = resolve(cwd); ; dir = dirname(dir)) {
    if (declaredDependencies(dir).has("adire-ui")) return dir;
    if (dirname(dir) === dir) return null;
  }
}

function updateCommand(dir: string, version: string): InstallCommand {
  const root = detectWorkspace(dir)?.root ?? null;
  const manager = detectPackageManager(dir, root);
  return {
    command: manager,
    args: [
      manager === "npm" ? "install" : "add",
      manager === "bun" ? "-d" : "-D",
      /* pnpm refuses to add to a workspace's root without it. */
      ...(manager === "pnpm" && root === dir ? ["-w"] : []),
      `adire-ui@${version}`,
    ],
    cwd: dir,
  };
}
