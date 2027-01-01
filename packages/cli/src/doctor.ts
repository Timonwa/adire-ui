import { existsSync, readFileSync } from "node:fs";
import { basename, join, posix, relative, sep } from "node:path";
import { findConfigRoot } from "./add.js";
import { runCheck, type ThemeVariables } from "./check.js";
import { readConfig, type AdireUiConfig } from "./config.js";
import { stripComments } from "./contrast.js";
import { findCssClashes, hasModeScript, listNames } from "./css-clashes.js";
import { MODE_SCRIPT_FILE, findModeHosts, planDarkMode } from "./dark-mode.js";
import {
  detectProject,
  importsTailwind,
  isStylesheetLoaded,
  type ProjectInfo,
} from "./detect.js";
import { UserError } from "./errors.js";
import { checkRequirements } from "./init.js";
import { IMPORT, sourceFiles } from "./install.js";
import { declaredDependencies } from "./package-manager.js";
import type { Io } from "./prompt.js";
import { recordedName } from "./registry.js";
import { isSetup } from "./remove.js";
import { themeTarget } from "./theme-file.js";

export interface DoctorOptions {
  cwd: string;
}

class DoctorError extends UserError {}

interface Findings {
  /** What's broken, each with its fix. */
  problems: string[];
  /** What may be meant, such as CSS of the app's own that changes the theme's. */
  notes: string[];
}

interface App {
  root: string;
  config: AdireUiConfig;
  project: ProjectInfo;
  /** Names a file from the folder the command runs in. */
  show(path: string): string;
}

const toPosix = (path: string) => path.split(sep).join("/");
const read = (path: string) =>
  existsSync(path) ? readFileSync(path, "utf8") : null;

/** Checks an app's setup and says how to fix what it finds; returns 1 when something is broken. Changes nothing. */
export async function runDoctor(
  options: DoctorOptions,
  io: Io,
): Promise<number> {
  try {
    return await diagnose(options, io);
  } catch (error) {
    if (error instanceof UserError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

async function diagnose({ cwd }: DoctorOptions, io: Io): Promise<number> {
  const root = findConfigRoot(cwd);
  const config = root ? readConfig(root) : null;
  if (!root || !config)
    throw new DoctorError(
      "Adire UI isn't set up here yet. Run npx adire-ui init first.",
    );
  const project = detectProject(cwd);
  const app: App = {
    root,
    config,
    project,
    show: (path) => toPosix(relative(project.dir, path)),
  };
  const found: Findings = { problems: [], notes: [] };
  checkVersions(app, found);
  const clashes = checkStylesheet(app, found);
  const themeProblem = await checkTheme(app);
  /* The app's own CSS can be what breaks the theme, so it's the first thing to fix then. */
  if (themeProblem) found.problems.push(...clashes, themeProblem);
  else found.notes.push(...clashes);
  checkInstalled(app, found);
  /* A UI package or a workspace's root holds no app to look at. */
  if (project.workspace && project.workspace.role !== "app")
    found.notes.push(
      "Run npx adire-ui doctor in each app too, to check its dark mode, links, and images.",
    );
  else {
    checkMode(app, found);
    checkProviders(app, found);
  }

  const list = (heading: string, steps: string[]) => {
    if (steps.length > 0)
      io.log(`${heading}\n${steps.map((step) => `  - ${step}`).join("\n")}`);
  };
  if (found.problems.length === 0)
    io.log("No problems found in Adire UI's setup.");
  list("Fix these:", found.problems);
  list("Worth a look, unless you meant it:", found.notes);
  return found.problems.length > 0 ? 1 : 0;
}

function checkVersions({ project }: App, { problems }: Findings): void {
  try {
    checkRequirements(project);
  } catch (error) {
    if (!(error instanceof UserError)) throw error;
    problems.push(error.message);
  }
}

/* The app's stylesheet has to load, and bring in Tailwind CSS and then Adire UI's. */
function checkStylesheet(
  { root, config, project, show }: App,
  { problems }: Findings,
): string[] {
  const path = join(root, config.stylesheet);
  const css = read(path);
  if (css === null) {
    problems.push(
      `Your main stylesheet, ${show(path)}, is missing. If it moved, correct "stylesheet" in adire-ui.json.`,
    );
    return [];
  }
  if (!importsTailwind(css))
    problems.push(
      `${show(path)} doesn't import Tailwind CSS. Add @import "tailwindcss"; at its top.`,
    );
  const imports = [...stripComments(css).matchAll(IMPORT)].map(
    ([, spec = ""]) => spec,
  );
  if (
    !imports.some((spec) => spec.endsWith(`${basename(config.css)}/index.css`))
  )
    problems.push(
      `${show(path)} doesn't import Adire UI's stylesheet. Add it with: npx adire-ui init`,
    );
  if (
    project.framework !== "unknown" &&
    path.startsWith(project.dir + sep) &&
    !isStylesheetLoaded(path, project.dir, read)
  )
    problems.push(
      `Nothing loads ${show(path)}, so the app shows no styles. Import it in your app's entry file or root layout.`,
    );
  const variables = read(join(root, config.css, "theme-variables.json"));
  if (variables === null) return [];
  const { light = [], dark = [] } = JSON.parse(
    variables,
  ) as Partial<ThemeVariables>;
  return findCssClashes(css, show(path), new Set([...light, ...dark]));
}

/* Enough to see the pattern; theme check lists them all. */
const MOST_FAILURES = 5;

/* What's wrong with the active theme, as one step to take. */
async function checkTheme({ root, config }: App): Promise<string | null> {
  const target = themeTarget(config, config.theme);
  if (!existsSync(join(root, target)))
    return `Your active theme's file, ${target}, is missing. Put it back, or switch to another theme: npx adire-ui theme default`;
  const index = read(join(root, config.css, "index.css"));
  if (index && !index.includes(`themes/${config.theme}.css`))
    return `${config.css}/index.css imports another theme than ${config.theme}, the one adire-ui.json names. Set it again: npx adire-ui theme ${config.theme}`;
  const lines: string[] = [];
  const code = await runCheck(
    { cwd: root, themes: [config.theme] },
    {
      interactive: false,
      log: (message) => void lines.push(message),
      select: () =>
        Promise.reject(new DoctorError("theme check asked a question.")),
      pickMany: () => Promise.resolve(null),
      confirm: () => Promise.resolve(false),
    },
  );
  if (code === 0) return null;
  const failures = lines
    .filter((line) => line.startsWith("FAIL "))
    .map((line) => line.slice("FAIL ".length));
  if (failures.length === 0) return lines.join(" ").trim();
  const shown = failures.slice(0, MOST_FAILURES);
  const rest = failures.length - shown.length;
  return `Your theme has colors that are hard to read or variables that are missing: ${shown.join("; ")}${rest > 0 ? `; and ${rest} more` : ""}. See how to fix them: npx adire-ui theme check ${config.theme}`;
}

const packageOf = (spec: string): string =>
  spec
    .split("/")
    .slice(0, spec.startsWith("@") ? 2 : 1)
    .join("/");

/* Each installed file is there, holds no unfinished merge, and can find what it imports. */
function checkInstalled(
  { root, config, project }: App,
  { problems }: Findings,
): void {
  const declared = declaredDependencies(root);
  if (project.workspace)
    for (const name of declaredDependencies(project.workspace.root))
      declared.add(name);
  const missingItems = new Set<string>();
  const recorded = new Set(
    Object.values(config.installed).flatMap(({ files }) => Object.keys(files)),
  );
  const missingPackages = new Set<string>();
  const unmerged: string[] = [];
  let needsInit = false;
  const aliases = [
    { prefix: `${config.ui.import}/`, dir: config.ui.dir },
    { prefix: `${config.lib.import}/`, dir: config.lib.dir },
    /* The longest first: a UI package's own name starts its lib path too. */
  ].sort((a, b) => b.prefix.length - a.prefix.length);

  for (const [name, { files }] of Object.entries(config.installed))
    for (const path of Object.keys(files)) {
      const source = read(join(root, path));
      if (source === null) {
        if (isSetup(name, config) || name === "theme-mode-script")
          needsInit = true;
        else missingItems.add(recordedName(name));
        continue;
      }
      if (/^<{7} /m.test(source) && /^>{7} /m.test(source)) unmerged.push(path);
      if (!/\.[jt]sx?$/.test(path)) continue;
      for (const [, spec = ""] of stripComments(source).matchAll(IMPORT)) {
        const alias = aliases.find(({ prefix }) => spec.startsWith(prefix));
        if (alias) {
          const file = posix.join(alias.dir, spec.slice(alias.prefix.length));
          /* A missing file that's recorded is reported once, by the item it belongs to. */
          if (
            ![".tsx", ".ts", ".jsx", ".js", ""].some(
              (end) =>
                recorded.has(file + end) || existsSync(join(root, file + end)),
            )
          )
            missingItems.add(recordedName(name));
        } else if (
          /^(@[a-z0-9-]|[a-z0-9])/.test(spec) &&
          !spec.startsWith("node:") &&
          !declared.has(packageOf(spec))
        )
          missingPackages.add(packageOf(spec));
      }
    }

  if (needsInit)
    problems.push(
      "Some of Adire UI's setup files are missing. Put them back with: npx adire-ui init",
    );
  if (missingItems.size > 0) {
    const names = [...missingItems].sort();
    problems.push(
      `${listNames(names)} ${names.length === 1 ? "is" : "are"} missing a file ${names.length === 1 ? "it needs" : "they need"}. Put back what's missing with: npx adire-ui add ${names.join(" ")}`,
    );
  }
  if (missingPackages.size > 0)
    problems.push(
      `Adire UI's components import ${listNames([...missingPackages].sort())}, which package.json doesn't list. Install: ${[...missingPackages].sort().join(" ")}`,
    );
  if (unmerged.length > 0)
    problems.push(
      `An update left changes to choose between in ${listNames(unmerged)}. Resolve the parts between the <<<<<<< and >>>>>>> markers.`,
    );
}

/* Dark mode needs its script before the page paints, and nothing else setting the mode. */
function checkMode(
  { config, project, show }: App,
  { problems, notes }: Findings,
): void {
  const plan = planDarkMode(
    project.dir,
    project.framework,
    `${config.ui.import}/base/theme-mode-script`,
  );
  if (plan.writes.length > 0)
    problems.push(
      `The dark mode script isn't in ${listNames(plan.writes.map(({ path }) => show(path)))}, so a page can flash in the wrong mode. Add it with: npx adire-ui init`,
    );
  /* A page doctor can't read may load the script in a way of its own. */
  notes.push(...plan.manual);
  const own = findModeHosts(project.dir, project.framework).filter((path) => {
    const source = read(path) ?? "";
    return hasModeScript(source) && !source.includes(MODE_SCRIPT_FILE);
  });
  if (own.length > 0)
    notes.push(
      `Remove the other dark mode script in ${listNames(own.map(show))}; Adire UI's replaces it.`,
    );
  if (declaredDependencies(project.dir).has("next-themes"))
    notes.push(
      "Remove next-themes, which sets the mode its own way; Adire UI's dark mode script replaces it.",
    );
}

/* Whether a file's <name> is always given a prop, up to where its tag ends or the next one starts. */
const hasBareTag = (source: string, tag: string, prop: string): boolean =>
  [
    ...source.matchAll(new RegExp(`<${tag}\\b((?:(?!/>|<)[\\s\\S])*)`, "g")),
  ].some(([, attributes = ""]) => !new RegExp(`\\b${prop}=`).test(attributes));

/* The links, images and mode controls the app connects itself. */
function checkProviders(
  { root, config, project, show }: App,
  { problems }: Findings,
): void {
  const own = [config.ui.dir, config.lib.dir].map((dir) => join(root, dir));
  const files = sourceFiles(project.dir)
    .filter(
      (path) =>
        /\.([jt]sx?|astro)$/.test(path) &&
        !/\.(test|spec|stories)\./.test(path) &&
        !own.some((dir) => path.startsWith(dir + sep)),
    )
    .map((path) => ({
      path,
      source: stripComments(readFileSync(path, "utf8")),
    }));

  for (const { path, source } of files) {
    const provider = /<(LinkProvider|ImageProvider)\b/.exec(source)?.[1];
    if (!provider) continue;
    /* In Next.js a file is a server component unless it says otherwise, and can't pass a component to a client one. */
    if (project.framework === "next" && !/^\s*["']use client["']/.test(source))
      problems.push(
        `${show(path)} renders ${provider} on the server, which fails. Move it to a file that starts with "use client", and render that file in your layout.`,
      );
    const image = /import\s+(\w+)[^;]*?from\s+["']next\/image["']/.exec(
      source,
    )?.[1];
    if (
      image &&
      new RegExp(`<ImageProvider\\s[^>]*component=\\{${image}\\}`).test(source)
    )
      problems.push(
        `${show(path)} gives ImageProvider Next.js's Image as it is, which fails on an image with no width and height. Pass a small component that renders it with both, or with fill.`,
      );
  }

  if (files.some(({ source }) => /<ThemeModeProvider\b/.test(source))) return;
  const toggles = files.filter(({ source }) =>
    hasBareTag(source, "ThemeModeToggle", "mode"),
  );
  if (toggles.length > 0)
    problems.push(
      `ThemeModeToggle in ${listNames(toggles.map(({ path }) => show(path)))} has no ThemeModeProvider around it, so it fails. Wrap your app in one.`,
    );
}
