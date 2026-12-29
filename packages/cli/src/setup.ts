import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Framework, ProjectInfo, SourceAlias } from "./detect.js";
import type { FileChange } from "./install.js";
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
  /** Tailwind CSS's major version once set up. */
  tailwind: number | null;
  sourceAlias: SourceAlias | null;
  /** Stylesheets importing Tailwind CSS once set up. */
  stylesheets: string[];
  /** Steps the setup couldn't do safely, for the user. */
  manual: string[];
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

/* Where each framework's starter imports its stylesheet from, and where a new one goes. */
const STYLESHEET_HOSTS: Partial<
  Record<Framework, { files: string[]; fallback: string }>
> = {
  vite: { files: ["src/main.tsx", "src/main.jsx"], fallback: "src/index.css" },
  "react-router": { files: ["app/root.tsx"], fallback: "app/app.css" },
  "tanstack-start": {
    files: ["src/routes/__root.tsx"],
    fallback: "src/styles.css",
  },
  next: {
    files: ["src/app/layout.tsx", "app/layout.tsx"],
    fallback: "app/globals.css",
  },
};

/**
 * Fills in what a fresh starter lacks for Adire UI: Tailwind CSS v4 (with the framework's
 * plugin and a stylesheet importing it) and an "@/" alias. Writes into `pending`;
 * a monorepo is left as it is, since its Tailwind CSS lives in the shared package.
 */
export function planSetup(
  project: ProjectInfo,
  pending: PendingFiles,
): SetupResult {
  const result: SetupResult = {
    dependencies: [],
    tailwind: project.tailwind,
    sourceAlias: project.sourceAlias,
    stylesheets: project.stylesheets,
    manual: [],
    hasReact: project.hasReact,
  };
  if (project.workspace) return result;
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
          `Add Tailwind CSS's Vite plugin to your Vite config: import tailwindcss from "@tailwindcss/vite", then tailwindcss() in plugins.`,
        );
      result.dependencies.push("tailwindcss", "@tailwindcss/vite");
    } else {
      const config = join(dir, "postcss.config.mjs");
      if (pending.read(config) === null) {
        pending.write(
          config,
          `export default {\n  plugins: {\n    "@tailwindcss/postcss": {},\n  },\n};\n`,
        );
      } else {
        result.manual.push(
          `Add "@tailwindcss/postcss": {} to the plugins in postcss.config.mjs.`,
        );
      }
      result.dependencies.push(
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
      /* Vite resolves imports itself; this makes it read the alias from tsconfig. */
      if (isViteBased) {
        const source = viteConfig ? pending.read(viteConfig) : null;
        const withPaths = source === null ? null : addTsconfigPaths(source);
        if (viteConfig && withPaths !== null)
          pending.write(viteConfig, withPaths);
        else
          result.manual.push(
            "Set resolve: { tsconfigPaths: true } in your Vite config so it reads the @/ alias.",
          );
      }
    }
  }
  return result;
}

/* The app's stylesheet gets Tailwind CSS's import at the top; without one, a new stylesheet is created and imported. */
function addTailwindStylesheet(
  project: ProjectInfo,
  pending: PendingFiles,
): string | null {
  const host = STYLESHEET_HOSTS[project.framework];
  if (!host) return null;
  const file = host.files
    .map((path) => join(project.dir, path))
    .find((path) => pending.read(path) !== null);
  const source = file ? (pending.read(file) ?? "") : null;
  /* A side-effect import, or a default or named one with a query, as TanStack Start's `import appCss from "../styles.css?url"`. */
  const imported = source?.match(
    /^import\s+(?:[^"';]+?\s+from\s+)?["'](\.\.?\/[^"'?]+\.css)(?:\?[^"']*)?["'];?/m,
  )?.[1];
  if (file && imported) {
    const stylesheet = join(file, "..", imported);
    const css = pending.read(stylesheet);
    if (css !== null) {
      if (!/@import\s+["']tailwindcss["']/.test(css))
        pending.write(stylesheet, `${TAILWIND_IMPORT}\n\n${css}`);
      return stylesheet;
    }
  }
  const stylesheet = join(project.dir, host.fallback);
  if (pending.read(stylesheet) === null)
    pending.write(stylesheet, `${TAILWIND_IMPORT}\n`);
  if (file && source !== null) {
    const importLine = `import "${toCssPath(file, stylesheet)}";`;
    pending.write(file, insertAfterImports(source, importLine));
  }
  return stylesheet;
}

/** Adds a line after a file's last import, or at the top when it has none. */
export function insertAfterImports(source: string, line: string): string {
  const imports = [
    ...source.matchAll(/^import\s[\s\S]*?["'][^"']+["'];?[ \t]*$/gm),
  ];
  const last = imports.at(-1);
  if (!last) return `${line}\n${source}`;
  const end = last.index + last[0].length;
  return `${source.slice(0, end)}\n${line}${source.slice(end)}`;
}

/* The index of the bracket that closes the one at `open`. */
function findClosing(source: string, open: number): number {
  let depth = 0;
  for (let index = open; index < source.length; index++) {
    const char = source[index];
    if (char === "[" || char === "{" || char === "(") depth++;
    else if (char === "]" || char === "}" || char === ")") {
      depth--;
      if (depth === 0) return index;
    }
  }
  return -1;
}

/** Imports Tailwind CSS's Vite plugin and adds it to `plugins`; null when there's no plugins list to extend. */
export function addVitePlugin(source: string): string | null {
  if (source.includes("@tailwindcss/vite")) return source;
  const plugins = /plugins\s*:\s*\[/.exec(source);
  if (!plugins) return null;
  const open = plugins.index + plugins[0].length - 1;
  const close = findClosing(source, open);
  if (close === -1) return null;
  const inner = source.slice(open + 1, close);
  let list: string;
  if (inner.includes("\n")) {
    const indent = inner.match(/\n([ \t]+)\S/)?.[1] ?? "    ";
    const trimmed = inner.replace(/\s*$/, "");
    const comma = trimmed.endsWith(",") || trimmed === "" ? "" : ",";
    list = `${trimmed}${comma}\n${indent}tailwindcss(),${inner.slice(trimmed.length)}`;
  } else {
    list =
      inner.trim() === ""
        ? "tailwindcss()"
        : `${inner.replace(/,?\s*$/, "")}, tailwindcss()`;
  }
  const edited = `${source.slice(0, open + 1)}${list}${source.slice(close)}`;
  const quote = /from\s+'/.test(source) ? "'" : '"';
  const semi = /from\s+["'][^"']+["'];/.test(source) ? ";" : "";
  return insertAfterImports(
    edited,
    `import tailwindcss from ${quote}@tailwindcss/vite${quote}${semi}`,
  );
}

/** Adds resolve.tsconfigPaths after the plugins list; null without one to follow. */
export function addTsconfigPaths(source: string): string | null {
  if (/tsconfigPaths/.test(source)) return source;
  const plugins = /^([ \t]*)plugins\s*:\s*\[/m.exec(source);
  if (!plugins) return null;
  const open = plugins.index + plugins[0].length - 1;
  const close = findClosing(source, open);
  if (close === -1) return null;
  /* Any comma that followed the plugins list now follows the new property instead. */
  return `${source.slice(0, close + 1)},\n${plugins[1]}resolve: { tsconfigPaths: true }${source.slice(close + 1)}`;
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
  if (source.includes(line)) return source;
  const open = source.match(/^---\r?\n/);
  if (!open) return `---\n${line}\n---\n${source}`;
  const close = source.indexOf("\n---", open[0].length - 1);
  if (close === -1) return `---\n${line}\n---\n${source}`;
  const body = source.slice(open[0].length, close + 1);
  const withLine =
    body.trim() === "" ? `${line}\n` : insertAfterImports(body, line);
  return `${source.slice(0, open[0].length)}${withLine}${source.slice(close + 1)}`;
}

/** Adds React's integration and Tailwind CSS's Vite plugin to astro.config; null when its shape isn't the starter's. */
export function addAstroConfig(
  source: string,
  { react, tailwind }: { react: boolean; tailwind: boolean },
): string | null {
  const config = /defineConfig\(\s*\{/.exec(source);
  if (!config) return null;
  const open = config.index + config[0].length - 1;
  const close = findClosing(source, open);
  if (close === -1) return null;
  if (
    (react && /integrations\s*:/.test(source)) ||
    (tailwind && /\bvite\s*:/.test(source))
  )
    return null;
  const lines = [
    ...(react ? ["integrations: [react()],"] : []),
    ...(tailwind ? ["vite: {", "\tplugins: [tailwindcss()],", "},"] : []),
  ];
  if (lines.length === 0) return source;
  const inner = source.slice(open + 1, close);
  const indent = inner.match(/\n([ \t]+)\S/)?.[1] ?? "  ";
  const step = indent.includes("\t") ? "\t" : indent;
  const block = lines
    .map((line) => `${indent}${line.replace("\t", step)}`)
    .join("\n");
  const body = inner.trim() === "" ? `\n${block}\n` : `\n${block}${inner}`;
  let edited = `${source.slice(0, open + 1)}${body}${source.slice(close)}`;
  const quote = /from\s+'/.test(source) ? "'" : '"';
  const semi = /from\s+["'][^"']+["'];/.test(source) ? ";" : "";
  if (react)
    edited = insertAfterImports(
      edited,
      `import react from ${quote}@astrojs/react${quote}${semi}`,
    );
  if (tailwind)
    edited = insertAfterImports(
      edited,
      `import tailwindcss from ${quote}@tailwindcss/vite${quote}${semi}`,
    );
  return edited;
}

/* Astro's page or layout that holds <head>: where the stylesheet and ThemeModeScript are imported. */
export const ASTRO_HOSTS = [
  "src/layouts/Layout.astro",
  "src/pages/index.astro",
];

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
    result.manual.push(
      `Run npx astro add${needsReact ? " react" : ""}${needsTailwind ? " tailwind" : ""}, then adire-ui init again.`,
    );
    return;
  }
  pending.write(configPath, edited);

  if (needsReact) {
    result.dependencies.push(
      "@astrojs/react",
      "react",
      "react-dom",
      "@types/react",
      "@types/react-dom",
    );
    const tsconfig = join(dir, "tsconfig.json");
    let text = pending.read(tsconfig);
    if (text !== null) {
      text = addCompilerOption(text, "jsx", `"react-jsx"`) ?? text;
      text = addCompilerOption(text, "jsxImportSource", `"react"`) ?? text;
      pending.write(tsconfig, text);
    }
  }
  if (needsTailwind) {
    result.dependencies.push("tailwindcss", "@tailwindcss/vite");
    const stylesheet = join(dir, "src/styles/global.css");
    if (pending.read(stylesheet) === null)
      pending.write(stylesheet, `${TAILWIND_IMPORT}\n`);
    const host = ASTRO_HOSTS.map((path) => join(dir, path)).find(
      (path) => pending.read(path) !== null,
    );
    if (host) {
      const relativePath = toCssPath(host, stylesheet);
      pending.write(
        host,
        addToFrontmatter(pending.read(host) ?? "", `import "${relativePath}";`),
      );
    } else {
      result.manual.push(
        `Import src/styles/global.css in the layout or page that holds <head>.`,
      );
    }
    result.tailwind = 4;
    result.stylesheets = [stylesheet];
  }
  result.hasReact = true;
}
