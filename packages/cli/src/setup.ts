import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, sep } from "node:path";
import {
  addListEntry,
  addNestedListEntry,
  addObjectEntry,
  findConfigObject,
} from "./config-object.js";
import {
  type Framework,
  type ProjectInfo,
  type SourceAlias,
  detectVite,
  findFiles,
  importsTailwind,
} from "./detect.js";
import type { FileChange } from "./install.js";
import { addImport } from "./imports.js";
import { toCssPath } from "./stylesheet.js";

/** Files edited in memory before anything is written, so later steps see earlier ones. */
export class PendingFiles {
  readonly #files = new Map<string, FileChange>();

  read(path: string): string | null {
    const pending = this.#files.get(path);
    if (pending) return pending.content;
    return existsSync(path) ? readFileSync(path, "utf8") : null;
  }

  write(path: string, content: string): void {
    const before =
      this.#files.get(path)?.before ??
      (existsSync(path) ? readFileSync(path, "utf8") : null);
    if (content === before) this.#files.delete(path);
    else this.#files.set(path, { path, content, before });
  }

  changes(): FileChange[] {
    return [...this.#files.values()];
  }
}

export interface SetupResult {
  /** npm packages the setup needs in the app. */
  dependencies: string[];
  /** The ones only the build uses: Tailwind CSS, its plugins and types. */
  devDependencies: string[];
  /** Tailwind CSS's major version once set up. */
  tailwind: number | null;
  sourceAlias: SourceAlias | null;
  /** Stylesheets importing Tailwind CSS once set up. */
  stylesheets: string[];
  /** Steps the setup couldn't do safely, for the user. */
  manual: string[];
  /** Why init has to stop here, with what to run first. */
  blocked?: string;
  hasReact: boolean;
}

const VITE_BASED: Framework[] = ["vite", "react-router", "tanstack-start"];
const VITE_CONFIGS = [
  "vite.config.ts",
  "vite.config.mts",
  "vite.config.js",
  "vite.config.mjs",
];
const TAILWIND_IMPORT = `@import "tailwindcss";`;

/* What Next.js reads its PostCSS plugins from; a second file beside one of these would be ignored, or replace it. */
const POSTCSS_CONFIG =
  /^(?:postcss\.config\.(?:[cm]?[jt]s|json)|\.postcssrc(?:\.\w+)?)$/;

type ReadFile = (path: string) => string | null;

const isPage = (name: string) => /^layout\.[jt]sx?$/.test(name);

/** Every App Router layout that renders <html>: the root one, or one per locale or route group. */
export function findNextLayouts(dir: string, read: ReadFile): string[] {
  return ["src/app", "app"]
    .flatMap((folder) => findFiles(join(dir, folder), isPage))
    .filter((path) => /<html\b/.test(read(path) ?? ""));
}

/** Every Astro layout or page that holds <head>: where the stylesheet and ThemeModeScript are imported. */
export function findAstroHosts(dir: string, read: ReadFile): string[] {
  return findFiles(join(dir, "src"), (name) => name.endsWith(".astro")).filter(
    (path) => /<head(\s[^>]*)?>/i.test(read(path) ?? ""),
  );
}

/** The first of the paths, without their extension, that exists as a component file. */
export function findSource(
  dir: string,
  names: string[],
  read: ReadFile,
): string | null {
  return (
    names
      .flatMap((name) =>
        [".tsx", ".jsx", ".ts", ".js"].map((extension) =>
          join(dir, `${name}${extension}`),
        ),
      )
      .find((path) => read(path) !== null) ?? null
  );
}

/* The module index.html loads, whatever its name; Vite's starter calls it src/main.tsx. */
function findViteEntry(dir: string, read: ReadFile): string | null {
  const html = read(join(dir, "index.html")) ?? "";
  for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) {
    const src = /\bsrc\s*=\s*["']([^"':?]+)/i.exec(tag)?.[1];
    if (!src || !/\btype\s*=\s*["']module["']/i.test(tag)) continue;
    const path = join(dir, src);
    if (read(path) !== null) return path;
  }
  return findSource(dir, ["src/main"], read);
}

/* The files that load the app's stylesheet in each framework, and where a new stylesheet goes. */
function findStylesheetHosts(
  dir: string,
  framework: Framework,
  read: ReadFile,
): { hosts: string[]; fallback: string } | null {
  const only = (host: string | null) => (host ? [host] : []);
  switch (framework) {
    case "vite": {
      const host = findViteEntry(dir, read);
      return {
        hosts: only(host),
        fallback: host
          ? join(host, "../index.css")
          : join(dir, "src/index.css"),
      };
    }
    case "react-router":
      return {
        hosts: only(findSource(dir, ["app/root"], read)),
        fallback: join(dir, "app/app.css"),
      };
    case "tanstack-start": {
      const host = findSource(
        dir,
        ["src/routes/__root", "app/routes/__root"],
        read,
      );
      return {
        hosts: only(host),
        fallback: host
          ? join(host, "../../styles.css")
          : join(dir, "src/styles.css"),
      };
    }
    case "next": {
      const layout = findSource(dir, ["src/app/layout", "app/layout"], read);
      const layouts = layout ? [layout] : findNextLayouts(dir, read);
      const [first] = layouts;
      if (first) {
        const app = first.slice(0, first.lastIndexOf(`${sep}app${sep}`));
        return { hosts: layouts, fallback: join(app, "app/globals.css") };
      }
      const page = findSource(dir, ["src/pages/_app", "pages/_app"], read);
      const isInSrc = existsSync(join(dir, "src"));
      return {
        hosts: only(page),
        fallback: page
          ? join(page, "../../styles/globals.css")
          : join(dir, isInSrc ? "src" : "", "app/globals.css"),
      };
    }
    default:
      return null;
  }
}

/**
 * Fills in what a fresh starter lacks for Adire UI: Tailwind CSS v4 (with the framework's
 * plugin and a stylesheet importing it) and an "@/" alias. Writes into `pending`;
 * a monorepo with a shared UI package is left as it is, since its Tailwind CSS lives there.
 */
export function planSetup(
  project: ProjectInfo,
  pending: PendingFiles,
  /** Whether --ui-package names the package Adire UI goes in. */
  hasUiPackage = false,
): SetupResult {
  const result: SetupResult = {
    dependencies: [],
    devDependencies: [],
    tailwind: project.tailwind,
    sourceAlias: project.sourceAlias,
    stylesheets: project.stylesheets,
    manual: [],
    hasReact: project.hasReact,
  };
  const { workspace } = project;
  if (
    workspace &&
    (hasUiPackage ||
      workspace.role !== "app" ||
      workspace.uiCandidates.length > 0)
  )
    return result;
  const dir = project.dir;
  const isViteBased = VITE_BASED.includes(project.framework);
  const viteConfig = isViteBased
    ? VITE_CONFIGS.map((file) => join(dir, file)).find(
        (path) => pending.read(path) !== null,
      )
    : undefined;

  if (
    project.tailwind === null &&
    (isViteBased || project.framework === "next")
  ) {
    const stylesheet = addTailwindStylesheet(project, pending);
    if (isViteBased) {
      const source = viteConfig ? pending.read(viteConfig) : null;
      const edited = source === null ? null : addVitePlugin(source);
      if (viteConfig && edited !== null) pending.write(viteConfig, edited);
      else
        result.manual.push(
          `Add Tailwind CSS's plugin to ${viteConfig ? basename(viteConfig) : "a vite.config.ts"}: import tailwindcss from "@tailwindcss/vite", then put tailwindcss() in plugins.`,
        );
      result.devDependencies.push("tailwindcss", "@tailwindcss/vite");
    } else {
      const config = readdirSync(dir).find((name) => POSTCSS_CONFIG.test(name));
      const manifest = pending.read(join(dir, "package.json")) ?? "";
      const current =
        config ?? (/"postcss"\s*:\s*\{/.test(manifest) ? "package.json" : null);
      if (current === null) {
        pending.write(
          join(dir, "postcss.config.mjs"),
          `export default {\n  plugins: {\n    "@tailwindcss/postcss": {},\n  },\n};\n`,
        );
      } else if (
        !pending.read(join(dir, current))?.includes("@tailwindcss/postcss")
      ) {
        result.manual.push(
          `Add Tailwind CSS to the PostCSS plugins in ${current}: "@tailwindcss/postcss": {}. Without it, nothing is styled.`,
        );
      }
      result.devDependencies.push(
        "tailwindcss",
        "@tailwindcss/postcss",
        "postcss",
      );
    }
    result.tailwind = 4;
    if (stylesheet) result.stylesheets = [stylesheet];
  }

  if (project.framework === "astro") setUpAstro(project, pending, result);

  if (project.sourceAlias === null) {
    const srcDir = existsSync(join(dir, "src")) ? "src" : "";
    const tsconfig = ["tsconfig.app.json", "tsconfig.json"]
      .map((file) => join(dir, file))
      .find((path) => pending.read(path) !== null);
    const edited = tsconfig
      ? addPathsAlias(
          pending.read(tsconfig) ?? "",
          "@/*",
          srcDir ? `./${srcDir}/*` : "./*",
        )
      : null;
    if (tsconfig && edited !== null) {
      pending.write(tsconfig, edited);
      result.sourceAlias = { prefix: "@/", dir: srcDir };
      if (isViteBased)
        addViteAlias(dir, srcDir, viteConfig, project, pending, result);
    }
  }
  return result;
}

/* Vite resolves imports itself, so it needs telling about the alias: from version 8 it can read it from tsconfig. */
function addViteAlias(
  dir: string,
  srcDir: string,
  viteConfig: string | undefined,
  project: ProjectInfo,
  pending: PendingFiles,
  result: SetupResult,
): void {
  const source = viteConfig ? pending.read(viteConfig) : null;
  const readsTsconfig = (detectVite(dir, project.workspace?.root) ?? 8) >= 8;
  /* Told already: by either way of reading tsconfig, or an "@" of its own. */
  if (source && /tsconfigPaths|tsconfig-paths|["']@["']\s*[:,]/.test(source))
    return;
  const entry: [string, string] = readsTsconfig
    ? ["tsconfigPaths", "true"]
    : ["alias", `{ "@": "/${srcDir}" }`];
  const edited =
    source === null || (!readsTsconfig && srcDir === "")
      ? null
      : addViteResolve(source, entry);
  if (viteConfig && edited !== null) pending.write(viteConfig, edited);
  else
    result.manual.push(
      `Tell Vite about the @/ import alias in ${viteConfig ? basename(viteConfig) : "a vite.config.ts"}: ${readsTsconfig || srcDir ? `resolve: { ${entry[0]}: ${entry[1]} }` : `in resolve.alias, "@" is the project's folder`}.`,
    );
}

/* The app's stylesheet gets Tailwind CSS's import at the top; without one, a new stylesheet is created and imported. */
function addTailwindStylesheet(
  project: ProjectInfo,
  pending: PendingFiles,
): string | null {
  const found = findStylesheetHosts(project.dir, project.framework, (path) =>
    pending.read(path),
  );
  if (!found) return null;
  const { hosts, fallback } = found;
  for (const file of hosts) {
    /* A side-effect import, or a default or named one with a query, as TanStack Start's `import appCss from "../styles.css?url"`. */
    const imported = (pending.read(file) ?? "").match(
      /^import\s+(?:[^"';]+?\s+from\s+)?["'](\.\.?\/[^"'?]+\.css)(?:\?[^"']*)?["'];?/m,
    )?.[1];
    const stylesheet = imported ? join(file, "..", imported) : null;
    if (stylesheet && pending.read(stylesheet) !== null) {
      addTailwindImport(stylesheet, pending);
      return stylesheet;
    }
  }
  addTailwindImport(fallback, pending);
  for (const file of hosts) {
    const importLine = `import "${toCssPath(file, fallback)}";`;
    pending.write(file, addImport(pending.read(file) ?? "", importLine));
  }
  return fallback;
}

function addTailwindImport(stylesheet: string, pending: PendingFiles): void {
  const css = pending.read(stylesheet);
  if (css === null) pending.write(stylesheet, `${TAILWIND_IMPORT}\n`);
  else if (!importsTailwind(css))
    pending.write(stylesheet, `${TAILWIND_IMPORT}\n\n${css}`);
}

/** Imports Tailwind CSS's Vite plugin and adds it to the config's own `plugins`; null when the config isn't an object init can read. */
export function addVitePlugin(source: string): string | null {
  if (source.includes("@tailwindcss/vite")) return source;
  const open = findConfigObject(source);
  const edited =
    open === null
      ? null
      : addListEntry(source, open, "plugins", "tailwindcss()");
  return (
    edited && addImport(edited, `import tailwindcss from "@tailwindcss/vite";`)
  );
}

/** Adds an entry to the config's `resolve`; null when the config isn't an object init can read, or sets the entry already. */
export function addViteResolve(
  source: string,
  entry: [key: string, value: string],
): string | null {
  const open = findConfigObject(source);
  return open === null
    ? null
    : addObjectEntry(source, open, "resolve", entry, "plugins");
}

/** Adds a paths entry to compilerOptions in a tsconfig (comments and all); null without compilerOptions. */
export function addPathsAlias(
  tsconfig: string,
  key: string,
  target: string,
): string | null {
  const entry = `"${key}": ["${target}"]`;
  const paths = /"paths"\s*:\s*\{/.exec(tsconfig);
  if (paths) {
    const end = paths.index + paths[0].length;
    const indent = tsconfig.slice(end).match(/^\r?\n([ \t]*)/)?.[1];
    return indent === undefined
      ? `${tsconfig.slice(0, end)} ${entry},${tsconfig.slice(end)}`
      : `${tsconfig.slice(0, end)}\n${indent}${entry},${tsconfig.slice(end)}`;
  }
  return addCompilerOption(tsconfig, "paths", `{ ${entry} }`);
}

/** Adds one compilerOptions entry, creating compilerOptions when the tsconfig only extends another. */
export function addCompilerOption(
  tsconfig: string,
  key: string,
  json: string,
): string | null {
  if (new RegExp(`"${key}"\\s*:`).test(tsconfig)) return tsconfig;
  const options = /"compilerOptions"\s*:\s*\{/.exec(tsconfig);
  if (options) {
    const end = options.index + options[0].length;
    const indent = tsconfig.slice(end).match(/^\r?\n([ \t]*)/)?.[1] ?? "    ";
    return `${tsconfig.slice(0, end)}\n${indent}"${key}": ${json},${tsconfig.slice(end)}`;
  }
  const open = tsconfig.indexOf("{");
  if (open === -1) return null;
  const indent = tsconfig.slice(open + 1).match(/^\r?\n([ \t]*)/)?.[1] ?? "  ";
  const inner = `${indent}${indent}`;
  return `${tsconfig.slice(0, open + 1)}\n${indent}"compilerOptions": {\n${inner}"${key}": ${json}\n${indent}},${tsconfig.slice(open + 1)}`;
}

/** Adds an import inside an .astro file's frontmatter, creating the frontmatter when there is none. */
export function addToFrontmatter(source: string, line: string): string {
  /* Matched by what it imports, since the file may quote it its own way. */
  const specifier = /["']([^"']+)["']/.exec(line)?.[1] ?? line;
  if (source.includes(`"${specifier}"`) || source.includes(`'${specifier}'`))
    return source;
  const open = source.match(/^---\r?\n/);
  if (!open) return `---\n${line}\n---\n${source}`;
  const close = source.indexOf("\n---", open[0].length - 1);
  if (close === -1) return `---\n${line}\n---\n${source}`;
  const body = source.slice(open[0].length, close + 1);
  const withLine = body.trim() === "" ? `${line}\n` : addImport(body, line);
  return `${source.slice(0, open[0].length)}${withLine}${source.slice(close + 1)}`;
}

/** Adds React's integration and Tailwind CSS's Vite plugin to astro.config; null when it isn't an object init can read. */
export function addAstroConfig(
  source: string,
  { react, tailwind }: { react: boolean; tailwind: boolean },
): string | null {
  let edited: string | null = source;
  /* Each is added first in the config, so the last one added comes first. */
  if (tailwind) {
    const open = findConfigObject(edited);
    edited =
      open === null
        ? null
        : addNestedListEntry(edited, open, "vite", "plugins", "tailwindcss()");
  }
  if (react && edited !== null) {
    const open = findConfigObject(edited);
    edited =
      open === null
        ? null
        : addListEntry(edited, open, "integrations", "react()");
  }
  if (edited === null) return null;
  if (react) edited = addImport(edited, `import react from "@astrojs/react";`);
  if (tailwind)
    edited = addImport(edited, `import tailwindcss from "@tailwindcss/vite";`);
  return edited;
}

function setUpAstro(
  project: ProjectInfo,
  pending: PendingFiles,
  result: SetupResult,
): void {
  const dir = project.dir;
  const manifest = pending.read(join(dir, "package.json")) ?? "{}";
  const needsReact = !manifest.includes('"@astrojs/react"');
  const needsTailwind = project.tailwind === null;
  if (!needsReact && !needsTailwind) return;

  const configPath = ["astro.config.mjs", "astro.config.ts", "astro.config.js"]
    .map((file) => join(dir, file))
    .find((path) => pending.read(path) !== null);
  const edited = configPath
    ? addAstroConfig(pending.read(configPath) ?? "", {
        react: needsReact,
        tailwind: needsTailwind,
      })
    : null;
  if (!configPath || edited === null) {
    const missing = [
      ...(needsReact ? ["React"] : []),
      ...(needsTailwind ? ["Tailwind CSS"] : []),
    ];
    result.blocked = `Adire UI needs ${missing.join(" and ")} in your Astro app, and init can't add ${missing.length > 1 ? "them" : "it"} to ${configPath ? `${basename(configPath)} safely: its settings aren't one plain object` : "an app with no astro.config file"}. Run this first, then init again: npx astro add${needsReact ? " react" : ""}${needsTailwind ? " tailwind" : ""}`;
    return;
  }
  pending.write(configPath, edited);

  if (needsReact) {
    result.dependencies.push("@astrojs/react", "react", "react-dom");
    result.devDependencies.push("@types/react", "@types/react-dom");
    const tsconfig = join(dir, "tsconfig.json");
    let text = pending.read(tsconfig);
    if (text !== null) {
      text = addCompilerOption(text, "jsx", `"react-jsx"`) ?? text;
      text = addCompilerOption(text, "jsxImportSource", `"react"`) ?? text;
      pending.write(tsconfig, text);
    }
  }
  if (needsTailwind) {
    result.devDependencies.push("tailwindcss", "@tailwindcss/vite");
    const stylesheet = join(dir, "src/styles/global.css");
    if (pending.read(stylesheet) === null)
      pending.write(stylesheet, `${TAILWIND_IMPORT}\n`);
    /* With no <head> to work from, init says at the end that nothing loads it. */
    for (const host of findAstroHosts(dir, (path) => pending.read(path)))
      pending.write(
        host,
        addToFrontmatter(
          pending.read(host) ?? "",
          `import "${toCssPath(host, stylesheet)}";`,
        ),
      );
    result.tailwind = 4;
    result.stylesheets = [stylesheet];
  }
  result.hasReact = true;
}
