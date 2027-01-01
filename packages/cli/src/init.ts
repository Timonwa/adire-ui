import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { UserError } from "./errors.js";
import {
  type AdireUiConfig,
  CONFIG_FILE,
  readConfig,
  serializeConfig,
} from "./config.js";
import {
  type ProjectInfo,
  type WorkspacePackage,
  detectProject,
  detectSourceAlias,
  findTailwindStylesheets,
  importsTailwind,
  isStylesheetLoaded,
  readJsonc,
} from "./detect.js";
import {
  MODE_SCRIPT_FILE,
  findModeHosts,
  planDarkMode,
  usesModeScriptFile,
} from "./dark-mode.js";
import { findCssClashes, hasModeScript } from "./css-clashes.js";
import { PendingFiles, addToFrontmatter, planSetup } from "./setup.js";
import { planExports } from "./package-exports.js";
import { type FileChange, type InstallPlan, planInstall } from "./install.js";
import {
  declaredDependencies,
  getInstallCommand,
  type RunInstall,
  type InstallTarget,
  installPackages,
} from "./package-manager.js";
import { offerMcp } from "./mcp-config.js";
import type { Io } from "./prompt.js";
import {
  chooseRegistry,
  fetchIndex,
  resolveItems,
  isUrl,
  type FetchedItem,
} from "./registry.js";
import {
  DEFAULT_THEME,
  PRESET_THEME,
  checkThemeName,
  localThemes,
  planPresetTheme,
  readPreset,
  shippedThemes,
  themeTarget,
} from "./theme-file.js";
import { warnContrast } from "./check.js";
import {
  addImportAfterTailwind,
  addSourceAfterImport,
  toCssPath,
} from "./stylesheet.js";

export interface InitOptions {
  cwd: string;
  registry?: string;
  theme?: string;
  /** A theme builder preset code: init writes a theme of its own from it. */
  preset?: string;
  /** The name for the preset's theme file. */
  name?: string;
  /** The app's main stylesheet, from the current folder; asked for when several import Tailwind CSS. */
  stylesheet?: string;
  /** The workspace package to install into, by name; asked for when several look like the shared UI. */
  uiPackage?: string;
  yes?: boolean;
  dryRun?: boolean;
  /** Leave out the offer to connect an AI tool, for a run that comes from one. */
  skipMcpOffer?: boolean;
  /** The environment to look for CI and coding agents in; tests pass their own. */
  env?: NodeJS.ProcessEnv;
  /** Runs the package manager; tests pass their own so nothing is installed. */
  install?: RunInstall;
}

/** Where Adire UI lives in this project: the folder holding adire-ui.json, and the package it belongs to. */
export interface Layout {
  root: string;
  /** The shared UI package in a monorepo; null in a single app. */
  uiPackage: WorkspacePackage | null;
  ui: AdireUiConfig["ui"];
  lib: AdireUiConfig["lib"];
}

export class InitError extends UserError {}

const toPosix = (path: string) => path.split(sep).join("/");

/** Runs init; returns the exit code. Everything it says goes through `io`. */
export async function runInit(options: InitOptions, io: Io): Promise<number> {
  try {
    return await init(options, io);
  } catch (error) {
    if (error instanceof UserError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

async function init(options: InitOptions, io: Io): Promise<number> {
  /* Checked before anything reads the project or the network. */
  const preset =
    options.preset === undefined ? null : readPreset(options.preset);
  if (options.name !== undefined && !preset)
    throw new InitError("--name goes with --preset <code>.");
  const presetTheme = checkThemeName(options.name ?? PRESET_THEME);

  const detected = detectProject(options.cwd);
  /* Every edit to the project's own files collects here first, so later steps build on earlier ones. */
  const pending = new PendingFiles();
  const setup = planSetup(detected, pending, options.uiPackage !== undefined);
  if (setup.blocked) throw new InitError(setup.blocked);
  const project: ProjectInfo = {
    ...detected,
    hasReact: setup.hasReact,
    tailwind: setup.tailwind,
    sourceAlias: setup.sourceAlias,
    stylesheets: setup.stylesheets,
  };
  checkRequirements(project);

  const layout = await chooseLayout(project, io, options.uiPackage);
  const existing = readConfig(layout.root);
  if (
    existing &&
    (preset || (options.theme ?? existing.theme) !== existing.theme)
  )
    throw new InitError(
      `Adire UI is already set up here. To change its theme: npx adire-ui theme ${
        preset
          ? `${options.name ? `${options.name} ` : ""}--preset ${options.preset}`
          : options.theme
      }`,
    );
  const stylesheet = await chooseStylesheet(
    project,
    layout,
    existing,
    pending,
    options.stylesheet,
    io,
  );
  const registry = await chooseRegistry(
    options.registry,
    options.cwd,
    (message) => io.log(message),
    { registry: existing?.registry, root: layout.root },
  );
  /* ADIRE_UI_REGISTRY is for one run, so only --registry is saved; a folder by its path from adire-ui.json, so it holds on a teammate's machine. */
  const savedRegistry =
    options.registry === undefined || isUrl(registry)
      ? (options.registry ?? existing?.registry)
      : toPosix(relative(layout.root, registry)) || ".";

  const index = await fetchIndex(registry);
  const shipped = shippedThemes(index);
  const theme = preset
    ? presetTheme
    : (options.theme ?? existing?.theme ?? DEFAULT_THEME);

  const config: AdireUiConfig = {
    theme,
    stylesheet: toPosix(relative(layout.root, stylesheet)),
    css: toPosix(relative(layout.root, join(dirname(stylesheet), "adire-ui"))),
    ui: layout.ui,
    lib: layout.lib,
    ...(savedRegistry === undefined ? {} : { registry: savedRegistry }),
    installed: { ...existing?.installed },
  };
  /* The active theme can be one the app made, which has a file and no item. */
  const isOwnTheme = !preset && !shipped.includes(theme);
  if (isOwnTheme && !localThemes(layout.root, config).includes(theme)) {
    throw new InitError(
      existing
        ? `Your active theme's file, ${themeTarget(config, theme)}, is missing. Put it back, or set "theme" to "${DEFAULT_THEME}" in ${CONFIG_FILE}, then run this again.`
        : `There's no theme called "${theme}". Themes: ${shipped.join(", ")}.`,
    );
  }
  /* Dark mode is set up in the app the command runs in; from the UI package or the root there's no app to edit. */
  const appDir =
    project.workspace?.role === "ui" || project.workspace?.role === "root"
      ? null
      : project.dir;
  const modeItem = usesModeScriptFile(project.framework)
    ? "adire-ui-mode"
    : "theme-mode-script";
  const items = await resolveItems(registry, [
    "css",
    ...(preset || isOwnTheme ? [] : [`theme-${theme}`]),
    ...(appDir ? [modeItem] : []),
  ]);
  const plan = planInstall(items, layout.root, config, {
    version: index.version ?? "unreleased",
    ...(appDir && modeItem === "adire-ui-mode"
      ? { publicDir: toPosix(relative(layout.root, join(appDir, "public"))) }
      : {}),
  });
  Object.assign(config.installed, plan.installed);
  const show = (path: string) => toPosix(relative(project.dir, path));
  const clashes = [
    /* Later on, the same CSS is the app's own choice, so only a first setup points it out. */
    ...(existing
      ? []
      : findCssClashes(
          pending.read(stylesheet) ?? "",
          show(stylesheet),
          readThemeVariables(items),
        )),
    ...(appDir ? findModeClashes(project, appDir, pending) : []),
  ];
  const packageSteps = planProjectEdits(
    project,
    layout,
    config,
    stylesheet,
    pending,
  );
  const presetWrite = preset
    ? await planPresetTheme(registry, layout.root, config, {
        theme,
        preset,
        parts: null,
        existsHint: "Choose another name with --name <name>.",
      })
    : null;
  if (presetWrite) plan.writes.push(presetWrite);
  const darkMode = appDir
    ? planDarkMode(
        appDir,
        project.framework,
        `${config.ui.import}/base/theme-mode-script`,
        (path) => pending.read(path),
      )
    : {
        writes: [],
        manual: [
          "Run npx adire-ui init in your app, to set up dark mode there.",
        ],
      };
  for (const change of darkMode.writes)
    pending.write(change.path, change.content);
  const imports =
    appDir && !existing
      ? planStylesheetImport(project, appDir, stylesheet, pending)
      : [];
  plan.writes.push(...pending.changes());
  plan.dependencies.push(...setup.dependencies);
  plan.devDependencies.push(...setup.devDependencies);
  const manual = [
    ...setup.manual,
    ...imports,
    ...darkMode.manual,
    ...packageSteps,
    ...clashes,
  ];
  const leftForYou =
    manual.length > 0
      ? `Left for you to do:\n${manual.map((step) => `  - ${step}`).join("\n")}`
      : null;
  const configWrite = configChange(layout.root, config);
  if (configWrite.content !== configWrite.before) plan.writes.push(configWrite);

  if (
    plan.writes.length === 0 &&
    plan.deletes.length === 0 &&
    plan.dependencies.length === 0 &&
    plan.devDependencies.length === 0
  ) {
    io.log("Adire UI is already set up here; nothing to change.");
    return 0;
  }
  describePlan(plan, project.dir, io);
  if (options.dryRun) {
    if (leftForYou) io.log(leftForYou);
    return 0;
  }
  if (!options.yes) {
    if (!io.interactive) {
      throw new InitError(
        "Run it again with --yes to apply these changes without a prompt.",
      );
    }
    if (!(await io.confirm("Make these changes?"))) return 1;
  }

  applyWrites(plan.writes);
  applyDeletes(plan.deletes);
  const target = installTarget(project, layout);
  const installs = [
    { packages: plan.dependencies, dev: false },
    { packages: plan.devDependencies, dev: true },
  ].filter(({ packages }) => packages.length > 0);
  const commands = installs.map(({ packages, dev }) =>
    getInstallCommand(target, packages, { dev }),
  );
  let failed = -1;
  for (const [index, { packages, dev }] of installs.entries()) {
    const { isInstalled } = await installPackages(
      target,
      packages,
      dev,
      options.install,
    );
    if (isInstalled) continue;
    failed = index;
    break;
  }
  if (presetWrite) warnContrast(presetWrite.path, io);
  if (failed !== -1) {
    const [first] = commands;
    io.log(
      `Adire UI's files are in place, but installing its npm packages failed. Run in ${first?.cwd}:\n${commands
        .slice(failed)
        .map(({ command, args }) => `  ${command} ${args.join(" ")}`)
        .join("\n")}${leftForYou ? `\n\n${leftForYou}` : ""}`,
    );
    return 1;
  }
  io.log(
    `Adire UI is set up with the ${theme} theme.\nAdd a component: npx adire-ui add button${leftForYou ? `\n\n${leftForYou}` : ""}`,
  );
  if (!options.skipMcpOffer)
    await offerMcp(
      project.dir,
      options.yes ? { ...io, interactive: false } : io,
      options.env,
    );
  return 0;
}

/* What already sets dark mode in an app that's about to get Adire UI's script, one step each for the user. */
function findModeClashes(
  project: ProjectInfo,
  appDir: string,
  pending: PendingFiles,
): string[] {
  const hosts = findModeHosts(appDir, project.framework, (path) =>
    pending.read(path),
  ).map((path) => ({ path, source: pending.read(path) ?? "" }));
  const script = usesModeScriptFile(project.framework)
    ? MODE_SCRIPT_FILE
    : "ThemeModeScript";
  if (hosts.some(({ source }) => source.includes(script))) return [];
  const steps = hosts
    .filter(({ source }) => hasModeScript(source))
    .map(
      ({ path }) =>
        `Remove the dark mode script in ${toPosix(relative(project.dir, path))}; ${script} replaces it.`,
    );
  const manifest = pending.read(join(appDir, "package.json")) ?? "";
  if (manifest.includes('"next-themes"'))
    steps.push(
      `Remove next-themes, which sets the mode its own way; ${script} replaces it.`,
    );
  return steps;
}

/* Every variable a theme sets, from the list the css item installs. */
function readThemeVariables(items: FetchedItem[]): Set<string> {
  const file = items
    .flatMap((item) => item.files)
    .find(({ path }) => path.endsWith("/theme-variables.json"));
  const { light = [], dark = [] } = file
    ? (JSON.parse(file.content) as { light?: string[]; dark?: string[] })
    : {};
  return new Set([...light, ...dark]);
}

/* An app that never loads its stylesheet shows Adire UI with no CSS. Only where init knows how the app is built, since another setup may load it from a template. */
function planStylesheetImport(
  project: ProjectInfo,
  appDir: string,
  stylesheet: string,
  pending: PendingFiles,
): string[] {
  const steps: string[] = [];
  const path = toPosix(relative(project.dir, stylesheet));
  const isAstro = project.framework === "astro";
  const hosts = isAstro
    ? findModeHosts(appDir, "astro", (file) => pending.read(file))
    : [];
  if (
    project.framework !== "unknown" &&
    stylesheet.startsWith(appDir + sep) &&
    !isStylesheetLoaded(stylesheet, appDir, (file) => pending.read(file))
  ) {
    for (const host of hosts)
      pending.write(
        host,
        addToFrontmatter(
          pending.read(host) ?? "",
          `import "${toCssPath(host, stylesheet)}";`,
        ),
      );
    if (hosts.length === 0)
      steps.push(
        `Import ${path} in your ${isAstro ? "layout" : "app's entry file or root layout"}; nothing loads it.`,
      );
  }
  const [host] = hosts;
  if (host && hosts.every((path) => toPosix(path).includes("/src/pages/")))
    steps.push(
      `Other pages need the stylesheet and ThemeModeScript lines from ${toPosix(relative(project.dir, host))} too; a shared layout holds them once.`,
    );
  return steps;
}

/** Stops when the project lacks what Adire UI needs, saying how to get it. */
export function checkRequirements(project: ProjectInfo): void {
  if (!project.hasReact) {
    throw new InitError(
      "Adire UI needs React, and this project doesn't use it yet.",
    );
  }
  if (project.react && !project.react.isSupported) {
    const add = project.packageManager === "npm" ? "install" : "add";
    throw new InitError(
      `Adire UI needs React 19.2 or later; this project has ${project.react.version}. Update it first: ${project.packageManager} ${add} react@latest react-dom@latest`,
    );
  }
  if (project.tailwind === null) {
    throw new InitError(
      "Adire UI needs Tailwind CSS v4, and this project doesn't use Tailwind CSS yet. Set it up first: https://tailwindcss.com/docs/installation",
    );
  }
  if (project.tailwind < 4) {
    throw new InitError(
      `Adire UI needs Tailwind CSS v4; this project uses v${project.tailwind}.`,
    );
  }
}

/** Single app: Adire UI beside the app's code. Monorepo: everything in the shared UI package. */
export async function chooseLayout(
  project: ProjectInfo,
  io: Io,
  uiPackageName?: string,
): Promise<Layout> {
  const workspace = project.workspace;
  let uiPackage: WorkspacePackage | null = null;
  if (uiPackageName !== undefined) {
    if (!workspace)
      throw new InitError(
        "--ui-package names a package in a monorepo, and this project isn't in one.",
      );
    uiPackage =
      workspace.packages.find((pkg) => pkg.name === uiPackageName) ?? null;
    if (!uiPackage)
      throw new InitError(
        `There's no package called "${uiPackageName}" in this workspace. Packages: ${workspace.packages.map((pkg) => pkg.name).join(", ")}.`,
      );
  } else if (workspace?.role === "ui") {
    uiPackage =
      workspace.packages.find((pkg) => project.dir === pkg.dir) ?? null;
  } else if (workspace && workspace.uiCandidates.length > 0) {
    /* One an earlier init set up is the answer already given. */
    const isSetUp = workspace.uiCandidates.filter((pkg) =>
      existsSync(join(pkg.dir, CONFIG_FILE)),
    );
    const candidates = isSetUp.length === 1 ? isSetUp : workspace.uiCandidates;
    const [only] = candidates;
    uiPackage =
      candidates.length === 1 && only
        ? only
        : await ask(
            io,
            "Which package holds your shared UI?",
            "--ui-package <name>",
            candidates.map((pkg) => ({
              label: `${pkg.name} (${toPosix(relative(workspace.root, pkg.dir))})`,
              value: pkg,
            })),
          );
  }

  if (uiPackage) {
    const manifest = readJsonc(join(uiPackage.dir, "package.json")) as {
      name?: unknown;
    } | null;
    if (typeof manifest?.name !== "string")
      throw new InitError(
        `${uiPackage.name}/package.json has no "name", and your apps import Adire UI by it. Give it one, such as "@acme/ui", then run this again.`,
      );
    /* Imported by package name, so apps and the package itself use the same paths. */
    const alias = detectSourceAlias(uiPackage.dir);
    const sourceDir =
      alias && alias.prefix === `${uiPackage.name}/`
        ? alias.dir
        : existsSync(join(uiPackage.dir, "src"))
          ? "src"
          : "";
    return {
      root: uiPackage.dir,
      uiPackage,
      ui: { dir: sourceDir || ".", import: uiPackage.name },
      lib: {
        dir: toPosix(join(sourceDir, "lib")),
        import: `${uiPackage.name}/lib`,
      },
    };
  }

  const alias = project.sourceAlias;
  if (!alias) {
    throw new InitError(
      'Adire UI needs an import alias such as "@/*" in tsconfig.json, and this project has none yet.',
    );
  }
  const prefix = alias.prefix.replace(/\/$/, "");
  return {
    root: project.dir,
    uiPackage: null,
    ui: { dir: toPosix(join(alias.dir, "ui")), import: `${prefix}/ui` },
    lib: { dir: toPosix(join(alias.dir, "lib")), import: `${prefix}/lib` },
  };
}

async function chooseStylesheet(
  project: ProjectInfo,
  layout: Layout,
  existing: AdireUiConfig | null,
  pending: PendingFiles,
  named: string | undefined,
  io: Io,
): Promise<string> {
  const current = existing ? join(layout.root, existing.stylesheet) : null;
  if (named !== undefined) {
    const path = resolve(project.dir, named);
    const css = pending.read(path);
    if (css === null) throw new InitError(`There's no file at ${named}.`);
    if (current && existsSync(current) && path !== current)
      throw new InitError(
        `Adire UI is already set up here with ${existing?.stylesheet}, named in ${CONFIG_FILE}.`,
      );
    if (!importsTailwind(css))
      throw new InitError(
        `${named} doesn't import Tailwind CSS. Add @import "tailwindcss"; at its top, or name the stylesheet that has it.`,
      );
    return path;
  }
  if (current && existsSync(current)) return current;
  /* In a monorepo the shared package's stylesheet comes first: the apps import it. */
  const inPackage = layout.uiPackage
    ? findTailwindStylesheets(layout.uiPackage.dir)
    : [];
  const candidates = inPackage.length > 0 ? inPackage : project.stylesheets;
  const [only] = candidates;
  if (!only) {
    throw new InitError(
      'No stylesheet here imports Tailwind CSS (@import "tailwindcss";).',
    );
  }
  if (candidates.length === 1) return only;
  return ask(
    io,
    "Which stylesheet is your app's main one?",
    "--stylesheet <path>",
    candidates.map((path) => ({
      label: toPosix(relative(project.dir, path)),
      value: path,
    })),
  );
}

async function ask<T>(
  io: Io,
  question: string,
  /* The option that answers it without a terminal. */
  flag: string,
  choices: { label: string; value: T }[],
): Promise<T> {
  if (!io.interactive) {
    throw new InitError(
      `${question} Name one with ${flag}: ${choices.map((c) => c.label).join(", ")}`,
    );
  }
  return io.select(question, choices, 0);
}

/** The edits to the project's own files: the import in its stylesheet and, in a monorepo, the package's exports. Returns what's left for the user. */
function planProjectEdits(
  project: ProjectInfo,
  layout: Layout,
  config: AdireUiConfig,
  stylesheet: string,
  pending: PendingFiles,
): string[] {
  const before = pending.read(stylesheet) ?? "";
  const importPath = toCssPath(
    stylesheet,
    join(layout.root, config.css, "index.css"),
  );
  let css = addImportAfterTailwind(before, importPath);
  if (css === null)
    throw new InitError(
      `${stylesheet} has no @import "tailwindcss"; line to follow.`,
    );
  if (layout.uiPackage)
    css = addSourceAfterImport(
      css,
      stylesheet,
      importPath,
      join(layout.root, config.ui.dir),
    );
  pending.write(stylesheet, css);

  const { workspace } = project;
  if (!layout.uiPackage || !workspace) return [];
  const path = join(layout.root, "package.json");
  const text = readFileSync(path, "utf8");
  const manifest = JSON.parse(text) as Record<string, unknown>;
  const { exports, steps } = planExports(
    workspace.root,
    layout.root,
    manifest,
    {
      "./base/*": `./${toPosix(join(config.ui.dir, "base"))}/*.tsx`,
      "./composites/*": `./${toPosix(join(config.ui.dir, "composites"))}/*.tsx`,
      "./lib/*": `./${config.lib.dir}/*.ts`,
    },
  );
  if (exports) {
    manifest.exports = exports;
    const indent = text.match(/^\{\n([ \t]+)/)?.[1] ?? "  ";
    pending.write(path, `${JSON.stringify(manifest, null, indent)}\n`);
  }
  const { name } = layout.uiPackage;
  const app =
    workspace.role === "app" ? join(project.dir, "package.json") : null;
  if (app && !declaredDependencies(project.dir).has(name))
    steps.push(
      `Add "${name}": "${project.packageManager === "npm" || project.packageManager === "yarn" ? "*" : "workspace:*"}" to the dependencies in ${toPosix(relative(workspace.root, app))}, then install; the app imports Adire UI from it.`,
    );
  return steps;
}

export function configChange(root: string, config: AdireUiConfig): FileChange {
  const path = join(root, CONFIG_FILE);
  return {
    path,
    content: serializeConfig(config),
    before: existsSync(path) ? readFileSync(path, "utf8") : null,
  };
}

function installTarget(project: ProjectInfo, layout: Layout): InstallTarget {
  const workspace = project.workspace;
  return {
    packageManager: project.packageManager,
    dir: layout.root,
    ...(workspace && layout.uiPackage
      ? {
          workspace: {
            root: workspace.root,
            packageName: layout.uiPackage.name,
          },
        }
      : {}),
  };
}

export function describePlan(plan: InstallPlan, root: string, io: Io): void {
  const show = (path: string) => toPosix(relative(root, path)) || ".";
  const list = (heading: string, paths: string[]) => {
    if (paths.length > 0)
      io.log(`${heading}:\n${paths.map((path) => `  ${path}`).join("\n")}`);
  };
  const merged = new Set(plan.merged.map((file) => file.path));
  list(
    "Create",
    plan.writes.filter((c) => c.before === null).map((c) => show(c.path)),
  );
  list(
    "Change",
    plan.writes
      .filter((c) => c.before !== null && !merged.has(c.path))
      .map((c) => show(c.path)),
  );
  list(
    "Merge Adire UI's changes into your edits",
    plan.merged.map(
      (file) =>
        `${show(file.path)}${file.conflicts > 0 ? ` (${file.conflicts} conflict${file.conflicts === 1 ? "" : "s"} to resolve between the <<<<<<< and >>>>>>> markers)` : ""}`,
    ),
  );
  list("Delete (no longer part of Adire UI)", plan.deletes.map(show));
  list(
    "Keep (yours differs from Adire UI's)",
    plan.conflicts.map((c) => show(c.path)),
  );
  list(
    "Keep (no longer part of Adire UI)",
    plan.leftovers.map(
      (leftover) => `${show(leftover.path)}: ${leftover.reason}`,
    ),
  );
  if (plan.dependencies.length > 0)
    io.log(`Install: ${plan.dependencies.join(", ")}`);
  if (plan.devDependencies.length > 0)
    io.log(`Install for development: ${plan.devDependencies.join(", ")}`);
}

export function applyDeletes(paths: string[]): void {
  for (const path of paths) rmSync(path, { force: true });
}

export function applyWrites(writes: FileChange[]): void {
  for (const change of writes) {
    mkdirSync(dirname(change.path), { recursive: true });
    writeFileSync(change.path, change.content);
  }
}
