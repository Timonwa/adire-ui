// Installs Adire's latest release into src/generated/release/ with the CLI's own code, so
// every demo on the site renders exactly what `npx adire add` gives a reader today.
//
// The release is the `release` branch, resolved to a commit so a build is repeatable. Before
// the first release there is no branch, and the workspace's committed packages/registry/r
// stands in, as version "unreleased". Once the branch exists, any failure fails the build.
// ADIRE_DEMO_REGISTRY (a URL or a folder) overrides the source for local work.
//
// When GitHub can't be reached, the last install is reused, except in CI (wherever CI is set,
// as GitHub Actions does), where a stale release must never ship. With --dev and no earlier install,
// the workspace's registry stands in. A source with no commit (the workspace, an override) is
// installed again only when its content changed, so a run that changes nothing writes nothing.
//
// Turborepo runs it once as @adire/site#fetch-release before the site's build and typecheck.
// It installs into a staging folder and renames it into place, so a reader never sees a half-written release.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchIndex, fetchItem } from "adire/dist/registry.js";
import { planInstall } from "adire/dist/install.js";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const OUT = join(SITE, "src/generated/release");
const STAGE = join(SITE, `src/generated/.release-${process.pid}`);
const REPO = "https://github.com/Timonwa/adire-ui";
const RAW = "https://raw.githubusercontent.com/Timonwa/adire-ui";
const WORKSPACE_REGISTRY = join(SITE, "../../packages/registry/r");
const isDev = process.argv.includes("--dev");
const reuseOffline = isDev || !process.env.CI;

/* Files land in STAGE; imports use the site's tsconfig alias, "@adire/release/*" for "./src/generated/release/*". */
const STAGE_DIR = relative(SITE, STAGE);
const CONFIG = {
  theme: "default",
  stylesheet: "src/styles/demo.css",
  css: join(STAGE_DIR, "css"),
  ui: { dir: join(STAGE_DIR, "ui"), import: "@adire/release/ui" },
  lib: { dir: join(STAGE_DIR, "lib"), import: "@adire/release/lib" },
  installed: {},
};

function readCached() {
  const path = join(OUT, "release.json");
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
}

/** The release branch's commit; null when there is no release yet, undefined when GitHub can't be reached. */
function resolveReleaseSha() {
  try {
    const output = execFileSync(
      "git",
      ["ls-remote", REPO, "refs/heads/release"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 20_000 },
    );
    return output.trim().split(/\s+/)[0] || null;
  } catch {
    return undefined;
  }
}

function resolveSource() {
  const override = process.env.ADIRE_DEMO_REGISTRY;
  if (override) return { base: override, sha: null, label: override };
  const sha = resolveReleaseSha();
  if (sha === null) {
    return {
      base: WORKSPACE_REGISTRY,
      sha: null,
      label: "workspace",
      unreleased: true,
    };
  }
  if (sha === undefined) {
    const cached = readCached();
    if (reuseOffline && cached) return { cached };
    if (isDev) {
      console.warn(
        "Couldn't reach GitHub and there is no earlier install; showing the workspace's registry.",
      );
      return {
        base: WORKSPACE_REGISTRY,
        sha: null,
        label: "workspace",
        unreleased: true,
      };
    }
    throw new Error(
      `Couldn't resolve ${REPO}'s release branch${cached ? "" : ", and there is no earlier install to reuse"}.`,
    );
  }
  return { base: `${RAW}/${sha}/packages/registry/r`, sha, label: "release" };
}

/* A handful of requests at a time, so a slow network doesn't open a hundred at once. */
async function mapLimit(values, limit, task) {
  const results = new Array(values.length);
  let next = 0;
  const worker = async () => {
    while (next < values.length) {
      const index = next++;
      results[index] = await task(values[index]);
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

const source = resolveSource();
if (source.cached) {
  console.warn(
    `Couldn't reach GitHub: keeping the installed release, adire-ui ${source.cached.version}.`,
  );
  process.exit(0);
}
const cached = readCached();
if (
  source.sha &&
  cached?.sha === source.sha &&
  existsSync(join(OUT, "manifest.json"))
) {
  console.log(
    `Release adire-ui ${cached.version} (${source.sha.slice(0, 7)}) is already installed.`,
  );
  process.exit(0);
}

const index = await fetchIndex(source.base);
/* Storybook's stories stay in Storybook: the site's examples are its own ```tsx preview blocks. */
const names = index.items
  .map((item) => item.name)
  .filter((name) => !name.endsWith("-story"));
const items = await mapLimit(names, 8, (name) => fetchItem(source.base, name));

const known = new Set(items.map((item) => item.id));
for (const item of items) {
  for (const dependency of item.registryDependencies) {
    if (
      !known.has(
        dependency.startsWith("@") ? dependency : `@adire/${dependency}`,
      )
    ) {
      throw new Error(
        `${item.name} needs ${dependency}, which the release's index doesn't list.`,
      );
    }
  }
}

/* What the install is made from: the items, the CLI code that writes them and this script. */
const digest = createHash("sha1")
  .update(
    JSON.stringify({ label: source.label, version: index.version, items }),
  )
  .update(
    readFileSync(fileURLToPath(import.meta.resolve("adire/dist/install.js"))),
  )
  .update(readFileSync(fileURLToPath(import.meta.url)))
  .digest("hex");
if (
  !source.sha &&
  cached?.digest === digest &&
  existsSync(join(OUT, "manifest.json"))
) {
  console.log(
    `adire-ui ${cached.version} from ${source.label} is already installed.`,
  );
  process.exit(0);
}

rmSync(STAGE, { recursive: true, force: true });
const plan = planInstall(items, SITE, CONFIG, {
  version: index.version ?? "unreleased",
  overwrite: true,
});
if (plan.dependencies.length > 0) {
  throw new Error(
    `The release needs packages the site doesn't declare: ${plan.dependencies.join(", ")}. Add them to apps/site/package.json.`,
  );
}
for (const change of plan.writes) {
  mkdirSync(dirname(change.path), { recursive: true });
  writeFileSync(change.path, change.content);
}

/* Styles install no file in an app (init reads them to write a theme); the builder composes from them. */
mkdirSync(join(STAGE, "styles"), { recursive: true });
for (const item of items) {
  for (const file of item.files) {
    if (file.path.startsWith("styles/")) {
      writeFileSync(join(STAGE, file.path), file.content);
    }
  }
}

const version = source.unreleased
  ? "unreleased"
  : (index.version ?? "unreleased");
writeFileSync(
  join(STAGE, "manifest.json"),
  `${JSON.stringify(
    {
      items: items.map((item) => ({
        name: item.name,
        type: item.type,
        title: item.title,
        description: item.description,
        registryDependencies: item.registryDependencies,
        dependencies: item.dependencies,
        files: item.files.map((file) => ({ path: file.path, type: file.type })),
      })),
    },
    null,
    2,
  )}\n`,
);
writeFileSync(
  join(STAGE, "release.json"),
  `${JSON.stringify({ version, sha: source.sha, source: source.label, digest }, null, 2)}\n`,
);

/* Two renames, retried because a concurrent run may put its own release in place between them; the last one wins. */
const old = [];
for (let attempt = 0; ; attempt++) {
  try {
    if (existsSync(OUT)) {
      old.push(`${STAGE}.old-${attempt}`);
      renameSync(OUT, old.at(-1));
    }
    renameSync(STAGE, OUT);
    break;
  } catch (error) {
    if (
      attempt >= 5 ||
      !["ENOENT", "ENOTEMPTY", "EEXIST", "EPERM"].includes(error.code)
    ) {
      rmSync(STAGE, { recursive: true, force: true });
      throw error;
    }
  }
}
for (const path of old) rmSync(path, { recursive: true, force: true });
console.log(
  `Installed adire-ui ${version} from ${source.label}: ${items.length} items, ${plan.writes.length} files.`,
);
