import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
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
} from "./detect.js";
import { planDarkMode, usesModeScriptFile } from "./dark-mode.js";
import { planMcpConfig } from "./mcp-config.js";
import { PendingFiles, planSetup } from "./setup.js";
import { type FileChange, type InstallPlan, planInstall } from "./install.js";
import {
  getInstallCommand,
  runInstall,
  type InstallTarget,
} from "./package-manager.js";
import type { Io } from "./prompt.js";
import {
  chooseRegistry,
  RegistryError,
  fetchIndex,
  fetchItem,
  resolveItems,
  isUrl,
} from "./registry.js";
import { THEME_PARTS, composeTheme, type ThemePart } from "./custom-theme.js";
import { PresetError, decodePreset, type Preset } from "./preset.js";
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
  /** The parts of the preset to apply, such as "colors,fonts"; the rest of the theme stays as it is. */
  only?: string;
  yes?: boolean;
  dryRun?: boolean;
  overwrite?: boolean;
}

export const DEFAULT_THEME = "default";
const PRESET_THEME = "custom";

/** Where Adire UI lives in this project: the folder holding adire-ui.json, and the package it belongs to. */
export interface Layout {
  root: string;
  /** The shared UI package in a monorepo; null in a single app. */
  uiPackage: WorkspacePackage | null;
  ui: AdireUiConfig["ui"];
  lib: AdireUiConfig["lib"];
}

export class InitError extends Error {}

const toPosix = (path: string) => path.split(sep).join("/");

/** Runs init; returns the exit code. Everything it says goes through `io`. */
export async function runInit(options: InitOptions, io: Io): Promise<number> {
  try {
    return await init(options, io);
  } catch (error) {
    if (error instanceof InitError || error instanceof RegistryError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

async function init(options: InitOptions, io: Io): Promise<number> {
  const detected = detectProject(options.cwd);
  /* Every edit to the project's own files collects here first, so later steps build on earlier ones. */
  const pending = new PendingFiles();
  const setup = planSetup(detected, pending);
  const project: ProjectInfo = {
    ...detected,
    hasReact: setup.hasReact,
    tailwind: setup.tailwind,
    sourceAlias: setup.sourceAlias,
    stylesheets: setup.stylesheets,
  };
  checkRequirements(project);

  const layout = await chooseLayout(project, io);
  const existing = readConfig(layout.root);
  const stylesheet = await chooseStylesheet(project, layout, existing, io);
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
  const themes = index.items
    .map((item) =>
      item.files.find((file) => file.path.startsWith("src/css/themes/")),
    )
    .filter((file) => file !== undefined)
    .map((file) => file.path.slice("src/css/themes/".length, -".css".length));
  const preset =
    options.preset === undefined ? null : readPreset(options.preset);
  const parts = readParts(options.only, preset !== null);
  const theme = preset
    ? presetThemeName(
        options.name ?? (parts === null ? undefined : existing?.theme),
      )
    : chooseTheme(themes, options.theme ?? existing?.theme);

  const config: AdireUiConfig = {
    theme,
    stylesheet: toPosix(relative(layout.root, stylesheet)),
    css: toPosix(relative(layout.root, join(dirname(stylesheet), "adire-ui"))),
    ui: layout.ui,
    lib: layout.lib,
    ...(savedRegistry === undefined ? {} : { registry: savedRegistry }),
    installed: { ...existing?.installed },
  };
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
    ...(preset ? [] : [`theme-${theme}`]),
    ...(appDir ? [modeItem] : []),
  ]);
  const plan = planInstall(items, layout.root, config, {
    version: index.version ?? "unreleased",
    overwrite: options.overwrite,
    ...(appDir && modeItem === "adire-ui-mode"
      ? { publicDir: toPosix(relative(layout.root, join(appDir, "public"))) }
      : {}),
  });
  Object.assign(config.installed, plan.installed);
  planProjectEdits(layout, config, stylesheet, pending);
  const presetWrite =
    preset && options.preset !== undefined
      ? await planPresetTheme(registry, layout.root, config, theme, preset, {
          code: options.preset.trim(),
          overwrite: options.overwrite === true,
          parts,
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
        manual: "Run npx adire-ui init in your app, to set up dark mode there.",
      };
  for (const change of darkMode.writes)
    pending.write(change.path, change.content);
  /* The tools' project files sit where the editor opens: the workspace root in a monorepo. */
  const mcp = planMcpConfig(project.workspace?.root ?? project.dir, pending);
  plan.writes.push(...pending.changes());
  plan.dependencies.push(...setup.dependencies);
  const manual = [
    ...setup.manual,
    ...(darkMode.manual ? [darkMode.manual] : []),
    ...mcp.manual,
  ];
  const configWrite = configChange(layout.root, config);
  if (configWrite.content !== configWrite.before) plan.writes.push(configWrite);

  if (
    plan.writes.length === 0 &&
    plan.deletes.length === 0 &&
    plan.dependencies.length === 0
  ) {
    io.log("Adire UI is already set up here; nothing to change.");
    return 0;
  }
  describePlan(plan, project.dir, io);
  if (options.dryRun) return 0;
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
  if (plan.dependencies.length > 0) {
    const command = getInstallCommand(
      installTarget(project, layout),
      plan.dependencies,
    );
    if (!runInstall(command)) {
      io.log(
        `Installing ${plan.dependencies.join(", ")} failed; run ${command.command} ${command.args.join(" ")} in ${command.cwd}.`,
      );
      return 1;
    }
  }
  if (presetWrite) warnContrast(presetWrite.path, io);
  const tools =
    mcp.added.length > 0
      ? `\nAdire UI's MCP server is added to ${mcp.added.join(" and ")}, so your AI tool can look components up.`
      : "\nUsing an AI coding tool? Add this MCP server, so it can look components up: npx -y adire-ui mcp";
  io.log(
    `Adire UI is set up with the ${theme} theme.\nAdd a component: npx adire-ui add button${tools}${manual.length > 0 ? `\n\nLeft for you to do:\n${manual.map((step) => `  - ${step}`).join("\n")}` : ""}`,
  );
  return 0;
}

function readPreset(code: string): Preset {
  try {
    return decodePreset(code);
  } catch (error) {
    if (error instanceof PresetError) {
      throw new InitError(`That preset code doesn't work: ${error.message}`);
    }
    throw error;
  }
}

function presetThemeName(name: string | undefined): string {
  const theme = name ?? PRESET_THEME;
  if (!/^[a-z][a-z0-9-]*$/.test(theme)) {
    throw new InitError(
      `"${theme}" can't be a theme name: use lowercase letters, digits and hyphens, starting with a letter.`,
    );
  }
  return theme;
}

function readParts(
  only: string | undefined,
  hasPreset: boolean,
): readonly ThemePart[] | null {
  if (only === undefined) return null;
  if (!hasPreset) throw new InitError("--only goes with --preset <code>.");
  const names = only
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const unknown = names.filter(
    (part) => !(THEME_PARTS as readonly string[]).includes(part),
  );
  if (names.length === 0 || unknown.length > 0) {
    throw new InitError(
      `--only takes ${THEME_PARTS.join(", ")}, separated by commas${unknown.length > 0 ? `, not ${unknown.join(", ")}` : ""}.`,
    );
  }
  return THEME_PARTS.filter((part) => names.includes(part));
}

/** The preset's theme file: the whole preset on the default theme, or with --only, some parts on the app's theme file. */
async function planPresetTheme(
  registry: string,
  root: string,
  config: AdireUiConfig,
  theme: string,
  preset: Preset,
  {
    code,
    overwrite,
    parts,
  }: { code: string; overwrite: boolean; parts: readonly ThemePart[] | null },
): Promise<FileChange> {
  const path = join(root, config.css, "themes", `${theme}.css`);
  const before = existsSync(path) ? readFileSync(path, "utf8") : null;
  /* With --only, the preset's parts go onto the app's theme file, if it has one. */
  const partial = parts !== null;
  const [base, style] = await Promise.all([
    partial && before !== null
      ? before
      : fetchItem(registry, `theme-${DEFAULT_THEME}`).then(
          (item) => item.files[0]?.content ?? "",
        ),
    fetchItem(registry, `style-${preset.style}`),
  ]);
  let content: string;
  try {
    content = composeTheme({
      base,
      style: style.files[0]?.content ?? "",
      preset,
      parts: parts ?? THEME_PARTS,
      /* A file the app already has keeps its own header. */
      ...(partial && before !== null ? {} : { name: { theme, code } }),
    });
  } catch (error) {
    throw new InitError(
      `${toPosix(relative(root, path))} can't take a preset: ${(error as Error).message} Run it again without --only to write a new theme file.`,
    );
  }
  /* Same rule as add: a theme file the app has changed is kept unless asked. --only asks. */
  if (before !== null && before !== content && !overwrite && !partial) {
    throw new InitError(
      `${toPosix(relative(root, path))} already exists. Run it again with --name <another-name>, or --overwrite to replace it.`,
    );
  }
  return { path, content, before };
}

function checkRequirements(project: ProjectInfo): void {
  if (!project.hasReact) {
    throw new InitError(
      "Adire UI needs React, and this project doesn't use it yet.",
    );
  }
  if (project.tailwind === null) {
    throw new InitError(
      "Adire UI needs Tailwind CSS v4, and this project doesn't use Tailwind CSS yet.",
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
): Promise<Layout> {
  const workspace = project.workspace;
  let uiPackage: WorkspacePackage | null = null;
  if (workspace?.role === "ui") {
    uiPackage =
      workspace.packages.find((pkg) => project.dir === pkg.dir) ?? null;
  } else if (workspace && workspace.uiCandidates.length > 0) {
    const [only] = workspace.uiCandidates;
    uiPackage =
      workspace.uiCandidates.length === 1 && only
        ? only
        : await ask(
            io,
            "Which package holds your shared UI?",
            workspace.uiCandidates.map((pkg) => ({
              label: `${pkg.name} (${toPosix(relative(workspace.root, pkg.dir))})`,
              value: pkg,
            })),
          );
  }

  if (uiPackage) {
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
  io: Io,
): Promise<string> {
  if (existing) {
    const path = join(layout.root, existing.stylesheet);
    if (existsSync(path)) return path;
  }
  /* In a monorepo the shared package's stylesheet comes first: the apps import it. */
  const inPackage = project.stylesheets.filter(
    (path) => layout.uiPackage && path.startsWith(layout.uiPackage.dir + sep),
  );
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
    candidates.map((path) => ({
      label: toPosix(relative(project.dir, path)),
      value: path,
    })),
  );
}

/* init asks nothing about themes: it installs the default, and `adire-ui theme <name>` switches later. */
function chooseTheme(themes: string[], chosen: string | undefined): string {
  if (chosen) {
    if (!themes.includes(chosen)) {
      throw new InitError(
        `There's no theme called "${chosen}". Themes: ${themes.join(", ")}.`,
      );
    }
    return chosen;
  }
  return themes.includes(DEFAULT_THEME)
    ? DEFAULT_THEME
    : (themes[0] ?? DEFAULT_THEME);
}

async function ask<T>(
  io: Io,
  question: string,
  choices: { label: string; value: T }[],
): Promise<T> {
  if (!io.interactive) {
    throw new InitError(
      `${question} Several fit: ${choices.map((c) => c.label).join(", ")}. Run init in a terminal to choose.`,
    );
  }
  return io.select(question, choices, 0);
}

/** The edits to the project's own files: the import in its stylesheet and, in a monorepo, the package's exports. */
function planProjectEdits(
  layout: Layout,
  config: AdireUiConfig,
  stylesheet: string,
  pending: PendingFiles,
): void {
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

  if (layout.uiPackage) {
    const path = join(layout.root, "package.json");
    const text = readFileSync(path, "utf8");
    const manifest = JSON.parse(text) as Record<string, unknown>;
    const exports = (
      manifest.exports && typeof manifest.exports === "object"
        ? manifest.exports
        : {}
    ) as Record<string, unknown>;
    const wanted: Record<string, string> = {
      "./base/*": `./${toPosix(join(config.ui.dir, "base"))}/*.tsx`,
      "./composites/*": `./${toPosix(join(config.ui.dir, "composites"))}/*.tsx`,
      "./lib/*": `./${config.lib.dir}/*.ts`,
    };
    const missing = Object.entries(wanted).filter(([key]) => !(key in exports));
    if (missing.length > 0) {
      manifest.exports = { ...exports, ...Object.fromEntries(missing) };
      const indent = text.match(/^\{\n([ \t]+)/)?.[1] ?? "  ";
      pending.write(path, `${JSON.stringify(manifest, null, indent)}\n`);
    }
  }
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
