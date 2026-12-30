import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const REPOSITORY = "Timonwa/adire-ui";
const TAG_PREFIX = "adire-ui-registry@";

/** The registry as Adire UI's repository holds it at a branch or tag. */
export function registryAt(ref: string): string {
  return `https://raw.githubusercontent.com/${REPOSITORY}/${ref}/packages/registry/r`;
}

/** The highest x.y.z among `adire-ui-registry@x.y.z` tag refs; prerelease and other tags are skipped. */
export function newestRelease(refs: string[]): string | null {
  let newest: number[] | null = null;
  for (const ref of refs) {
    const match = ref.match(/(?:^|\/)adire-ui-registry@(\d+\.\d+\.\d+)$/);
    if (!match?.[1]) continue;
    const version = match[1].split(".").map(Number);
    const step = version.findIndex((part, i) => part !== newest?.[i]);
    if (
      newest === null ||
      (step !== -1 && (version[step] ?? 0) > (newest[step] ?? 0))
    ) {
      newest = version;
    }
  }
  return newest ? newest.join(".") : null;
}

const TAGS_API = `https://api.github.com/repos/${REPOSITORY}/git/matching-refs/tags/${TAG_PREFIX}`;
const OVERRIDE_HINT =
  "Pass --registry or set ADIRE_UI_REGISTRY to install from another copy of the registry.";

/** The newest release's registry, read from GitHub's tag list; null before Adire UI's first release. */
export async function latestRelease(): Promise<{
  version: string;
  registry: string;
} | null> {
  let response: Response;
  try {
    response = await fetch(TAGS_API, {
      headers: { accept: "application/vnd.github+json" },
    });
  } catch {
    throw new RegistryError(
      `Couldn't reach GitHub to find Adire UI's latest release. ${OVERRIDE_HINT}`,
    );
  }
  if (!response.ok) {
    const reason =
      response.status === 403 || response.status === 429
        ? "GitHub's rate limit for this network was reached"
        : `GitHub answered ${response.status}`;
    throw new RegistryError(
      `Couldn't find Adire UI's latest release: ${reason}. ${OVERRIDE_HINT}`,
    );
  }
  const refs: unknown = await response.json();
  const version = newestRelease(
    Array.isArray(refs)
      ? refs
          .map((ref: unknown) => (isRecord(ref) ? ref.ref : undefined))
          .filter((ref) => typeof ref === "string")
      : [],
  );
  return version
    ? { version, registry: registryAt(`${TAG_PREFIX}${version}`) }
    : null;
}

let latest: ReturnType<typeof latestRelease> | undefined;

/**
 * The registry a command reads: the one it was given (--registry, then ADIRE_UI_REGISTRY,
 * then adire-ui.json), else the newest release's tag, looked up once per run.
 */
export async function chooseRegistry(
  flag: string | undefined,
  cwd: string,
  notify?: (message: string) => void,
  saved?: { registry: string | undefined; root: string },
): Promise<string> {
  /* A folder is relative to where the command runs, or to adire-ui.json when it's saved there. */
  const given = flag ?? process.env.ADIRE_UI_REGISTRY;
  if (given) return isUrl(given) ? given : resolve(cwd, given);
  if (saved?.registry) {
    return isUrl(saved.registry)
      ? saved.registry
      : resolve(saved.root, saved.registry);
  }
  latest ??= latestRelease();
  const release = await latest.catch((error: unknown) => {
    latest = undefined;
    throw error;
  });
  if (release) return release.registry;
  /* Before the first release there's no tag to read, so main is the only registry there is. */
  notify?.(
    "Adire UI has no release yet, so this reads the registry from main.",
  );
  return registryAt("main");
}

/* Each namespace's folder under the registry base. */
const NAMESPACES: Record<string, string> = {
  "@adire-ui": "",
  "@adire-ui-firebase": "firebase",
};

export interface FetchedFile {
  path: string;
  type: string;
  content: string;
}

export interface FetchedItem {
  /** Namespaced: "@adire-ui/button". */
  id: string;
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  files: FetchedFile[];
}

export interface RegistryIndexItem {
  name: string;
  title: string;
  description: string;
  files: { path: string; type: string }[];
}

export interface RegistryIndex {
  /** The release this registry was built for; absent in a build from a branch. */
  version?: string;
  items: RegistryIndexItem[];
}

export class RegistryError extends Error {}

/** "button" and "@adire-ui/button" are the same item; another namespace must be named. */
export function toItemId(name: string): string {
  return name.startsWith("@") ? name : `@adire-ui/${name}`;
}

/** How adire-ui.json names an item: Adire UI's own by name, another namespace's by full id, so names can't collide. */
export function recordedName(name: string): string {
  const id = toItemId(name);
  return id.startsWith("@adire-ui/") ? id.slice("@adire-ui/".length) : id;
}

/**
 * The registry as a release left it, for merging into files edited since: a registry read
 * from a GitHub branch is read from that release's tag. Null when there's no such place.
 */
export function releaseRegistry(base: string, version: string): string | null {
  if (version === "unreleased") return null;
  const match = base.match(
    /^(https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/)[^/]+(\/.*)$/,
  );
  return match ? `${match[1]}adire-ui-registry@${version}${match[2]}` : null;
}

function locate(base: string, id: string): string {
  const match = id.match(/^(@[a-z0-9-]+)\/([a-z0-9-]+)$/);
  const folder = match?.[1] === undefined ? undefined : NAMESPACES[match[1]];
  if (!match?.[2] || folder === undefined) {
    throw new RegistryError(`"${id}" isn't an Adire UI item name.`);
  }
  return [base.replace(/\/$/, ""), folder, `${match[2]}.json`]
    .filter(Boolean)
    .join("/");
}

export const isUrl = (base: string) => /^https?:\/\//.test(base);

/* A registry is a URL, or a folder on disk (a local build, and the tests). */
async function readJson(location: string): Promise<unknown> {
  if (isUrl(location)) {
    let response: Response;
    try {
      response = await fetch(location);
    } catch {
      throw new RegistryError(`Couldn't reach ${location}.`);
    }
    if (response.status === 404)
      throw new RegistryError(`Not found: ${location}`);
    if (!response.ok) {
      throw new RegistryError(`${location} answered ${response.status}.`);
    }
    return response.json();
  }
  const path = resolve(location);
  if (!existsSync(path)) throw new RegistryError(`Not found: ${path}`);
  return JSON.parse(readFileSync(path, "utf8"));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((entry) => typeof entry === "string")
    : [];

export async function fetchIndex(base: string): Promise<RegistryIndex> {
  const location = isUrl(base)
    ? `${base.replace(/\/$/, "")}/registry.json`
    : join(base, "registry.json");
  const value = await readJson(location);
  if (!isRecord(value) || !Array.isArray(value.items)) {
    throw new RegistryError(`${location} isn't an Adire UI registry.`);
  }
  return value as unknown as RegistryIndex;
}

export async function fetchItem(
  base: string,
  name: string,
): Promise<FetchedItem> {
  const id = toItemId(name);
  const value = await readJson(locate(base, id));
  if (
    !isRecord(value) ||
    typeof value.name !== "string" ||
    !Array.isArray(value.files)
  ) {
    throw new RegistryError(`"${id}" isn't a valid registry item.`);
  }
  return {
    id,
    name: value.name,
    type: String(value.type),
    title: String(value.title ?? value.name),
    description: String(value.description ?? ""),
    dependencies: strings(value.dependencies),
    registryDependencies: strings(value.registryDependencies),
    files: value.files.filter(isRecord).map((file) => ({
      path: String(file.path),
      type: String(file.type),
      content: String(file.content ?? ""),
    })),
  };
}

/** An item's props, stories, word sets or tokens from the registry's docs/ folder; null for a registry built without them. */
export async function fetchDocs(
  base: string,
  name: string,
): Promise<Record<string, unknown> | null> {
  const location = locate(base, toItemId(name)).replace(
    /([/\\])([^/\\]+\.json)$/,
    "$1docs$1$2",
  );
  try {
    const value = await readJson(location);
    return isRecord(value) ? value : null;
  } catch (error) {
    if (error instanceof RegistryError && error.message.startsWith("Not found"))
      return null;
    throw error;
  }
}

/** The items and everything they depend on, each once, dependencies before the items that need them. */
export async function resolveItems(
  base: string,
  names: string[],
): Promise<FetchedItem[]> {
  const ordered: FetchedItem[] = [];
  const seen = new Set<string>();
  const visit = async (name: string) => {
    const id = toItemId(name);
    if (seen.has(id)) return;
    seen.add(id);
    const item = await fetchItem(base, id);
    for (const dependency of item.registryDependencies) await visit(dependency);
    ordered.push(item);
  };
  for (const name of names) await visit(name);
  return ordered;
}
