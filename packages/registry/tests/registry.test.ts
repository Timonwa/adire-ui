import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { buildDocs, DOCS_BUILDS } from "../scripts/build-docs.mjs";
import {
  buildComponentsList,
  COMPONENTS_FILE,
} from "../scripts/build-skill.mjs";

/* What breaks a consumer's `adire-ui add` is invisible locally: a file the manifest names
   but nobody wrote, a dependency that resolves to nothing, an import the manifest never
   declares. These read the manifest against the tree. */

interface Item {
  name: string;
  /** `@adire-ui/button` or `@adire-ui-firebase/data-table` — a name is unique only within its registry. */
  id: string;
  /** Where `pnpm build` writes this item's JSON. */
  out: string;
  type: string;
  title?: string;
  description?: string;
  registryDependencies?: string[];
  dependencies?: string[];
  files?: { path: string; type: string }[];
}

/* Two registries: the Firebase twins live under their own namespace, and install
   under their -firebase file names beside the regular components. */
const MANIFESTS = [
  { file: "registry.json", namespace: "@adire-ui", out: "r" },
  {
    file: "firebase/registry.json",
    namespace: "@adire-ui-firebase",
    out: "r/firebase",
  },
];
const items: Item[] = MANIFESTS.flatMap(({ file, namespace, out }) =>
  (JSON.parse(readFileSync(file, "utf8")) as { items: Item[] }).items.map(
    (item) => ({ ...item, id: `${namespace}/${item.name}`, out }),
  ),
);
const byId = new Map(items.map((item) => [item.id, item]));
const OUR_NAMESPACE = /^@adire-ui(-firebase)?\//;

/** The file names an item installs, without extension — what an import resolves to. */
const installs = (item: Item | undefined) =>
  (item?.files ?? []).map((file) =>
    file.path
      .split("/")
      .pop()
      ?.replace(/\.tsx?$/, ""),
  );

/** Every file the registry ships, by path. */
const shipped = new Map<string, Item>();
for (const item of items) {
  for (const file of item.files ?? []) shipped.set(file.path, item);
}

/** Everything on disk that a consumer could plausibly install. */
function onDisk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? onDisk(path) : [path];
  });
}
/* Ours, not a consumer's: tests, the ambient declaration that lets the repo
   typecheck a CSS import, and READMEs for contributors browsing the folders. */
const OURS = [".test.ts", "env.d.ts", "README.md"];
const sources = onDisk("src").filter(
  (path) => !OURS.some((ending) => path.endsWith(ending)),
);

/** Every item the CLI would fetch for `id`, dependencies of dependencies included. */
function closure(id: string, seen = new Set<string>()): Set<string> {
  for (const dependency of byId.get(id)?.registryDependencies ?? []) {
    if (!OUR_NAMESPACE.test(dependency) || seen.has(dependency)) continue;
    seen.add(dependency);
    closure(dependency, seen);
  }
  return seen;
}

describe("the manifest and the tree agree", () => {
  it("names no file that does not exist", () => {
    const ghosts = [...shipped.keys()].filter((path) => !existsSync(path));
    expect(ghosts).toEqual([]);
  });

  it("ships every file in the tree", () => {
    const unshipped = sources.filter((path) => !shipped.has(path));
    expect(unshipped).toEqual([]);
  });

  it("gives every item a title and a description", () => {
    const bare = items
      .filter((item) => !item.title || !item.description)
      .map((item) => item.name);
    expect(bare).toEqual([]);
  });

  it("names each item once", () => {
    const seen = new Set<string>();
    const duplicates = items
      .map((item) => item.id)
      .filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
    expect(duplicates).toEqual([]);
  });
});

describe("dependencies resolve", () => {
  it("points every @adire-ui dependency at an item that exists", () => {
    const dangling: string[] = [];
    for (const item of items) {
      for (const dependency of item.registryDependencies ?? []) {
        if (!OUR_NAMESPACE.test(dependency)) continue;
        if (!byId.has(dependency)) dangling.push(`${item.id} -> ${dependency}`);
      }
    }
    expect(dangling).toEqual([]);
  });

  it("installs every registry file a component imports", () => {
    /* An import that nothing in the closure fetches installs a broken file: the
		   component arrives and the thing it reads does not. Transitively is enough —
		   that is how the CLI resolves — so a dependency of a dependency counts. */
    const missing: string[] = [];
    for (const [path, item] of shipped) {
      if (!path.endsWith(".tsx") && !path.endsWith(".ts")) continue;
      const source = readFileSync(path, "utf8");
      const installed = new Set(
        [...closure(item.id)].flatMap((id) => installs(byId.get(id))),
      );
      for (const [, imported] of source.matchAll(
        /from "@\/(?:ui\/(?:base|composites|patterns|layouts)|lib\/utils)\/([a-z0-9-]+)"/g,
      )) {
        if (installed.has(imported)) continue;
        /* A file may import a sibling shipped by the same item. */
        if ((item.files ?? []).some((f) => f.path.endsWith(`/${imported}.tsx`)))
          continue;
        missing.push(`${item.id} imports ${imported}, which nothing installs`);
      }
    }
    expect([...new Set(missing)]).toEqual([]);
  });

  it("declares nothing a component does not import", () => {
    /* The other direction. A declaration nobody imports installs a file the consumer
		   never asked for and does not need, and there is no error to notice — so the list
		   only grows. Seven had built up before this checked. */
    const stale: string[] = [];
    for (const [path, item] of shipped) {
      if (!path.endsWith(".tsx") && !path.endsWith(".ts")) continue;
      const source = readFileSync(path, "utf8");
      const imported = new Set(
        [
          ...source.matchAll(
            /from "@\/(?:ui\/(?:base|composites|patterns|layouts)|lib\/utils)\/([a-z0-9-]+)"/g,
          ),
        ].map(([, name]) => name),
      );
      for (const dependency of item.registryDependencies ?? []) {
        const name = dependency.replace(/^@[^/]+\//, "");
        if (imported.has(name)) continue;
        /* Or by the file it installs: @adire-ui-firebase/paging is paging-firebase. */
        if (
          installs(byId.get(dependency)).some(
            (file) => file && imported.has(file),
          )
        )
          continue;
        /* A story shipped by the same item may be the one importing it. */
        const inSibling = (item.files ?? []).some((file) => {
          if (!file.path.endsWith(".stories.tsx")) return false;
          return readFileSync(file.path, "utf8").includes(`/${name}"`);
        });
        if (inSibling) continue;
        stale.push(
          `${item.id} declares ${dependency}, which it does not import`,
        );
      }
    }
    expect([...new Set(stale)]).toEqual([]);
  });
});

describe("the built output is current", () => {
  it("has a built file for every item", () => {
    const absent = items
      .map((item) => join(item.out, `${item.name}.json`))
      .filter((path) => !existsSync(path));
    expect(absent).toEqual([]);
  });

  it("carries the source as it stands now", () => {
    /* A stale r/ ships yesterday's component to whoever installs today. */
    const stale: string[] = [];
    for (const item of items) {
      const path = join(item.out, `${item.name}.json`);
      if (!existsSync(path)) continue;
      const output = JSON.parse(readFileSync(path, "utf8")) as {
        files?: { path: string; content?: string }[];
      };
      for (const file of output.files ?? []) {
        if (file.content === undefined) continue;
        const source = readFileSync(file.path, "utf8");
        if (file.content !== source) stale.push(`${item.id}: ${file.path}`);
      }
    }
    expect(stale).toEqual([]);
  });
});

const { output, unmatchedArgs } = await buildDocs();

describe("the MCP server's docs", () => {
  it("are current, with none missing or left over", () => {
    /* The MCP server answers from these, so a stale file tells an AI tool about props that changed. */
    const problems: string[] = [];
    for (const [path, content] of output) {
      if (!existsSync(path)) problems.push(`missing ${path}`);
      else if (readFileSync(path, "utf8") !== content)
        problems.push(`stale ${path}`);
    }
    for (const { out } of DOCS_BUILDS) {
      for (const name of existsSync(out) ? readdirSync(out) : []) {
        if (!output.has(`${out}/${name}`))
          problems.push(`left over ${out}/${name}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it("list every exported component with its props", () => {
    const missing: string[] = [];
    for (const item of items) {
      const names = (item.files ?? [])
        .filter(
          (file) =>
            /\.tsx$/.test(file.path) && !file.path.includes(".stories."),
        )
        .flatMap((file) =>
          [
            ...readFileSync(file.path, "utf8").matchAll(
              /^export function ([A-Z]\w*)/gm,
            ),
          ].map((match) => match[1]),
        );
      if (names.length === 0) continue;
      const path = `${item.out}/docs/${item.name}.json`;
      const docs = existsSync(path)
        ? (JSON.parse(readFileSync(path, "utf8")) as {
            components?: { name: string; props: unknown[] }[];
          })
        : {};
      for (const name of names) {
        const found = docs.components?.some(
          (component) =>
            component.name === name && Array.isArray(component.props),
        );
        if (!found) missing.push(`${item.id}: ${name}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("describe only props that exist", () => {
    /* An argTypes entry left behind by a renamed prop would describe nothing. */
    expect(unmatchedArgs).toEqual([]);
  });
});

describe("the stylesheet structure", () => {
  it("imports only files an install puts beside it", () => {
    /* A project's own changes live in the app's stylesheet, never here: an import
		   of a file the registry does not ship breaks every install. */
    const ships = new Set(
      items
        .filter((item) => item.name === "css" || item.name.startsWith("theme-"))
        .flatMap((item) => item.files ?? [])
        .map((file) => file.path.replace("src/css/", "")),
    );
    const imports = [
      ...readFileSync("src/css/index.css", "utf8")
        /* The header shows an example import; only real ones count. */
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .matchAll(/@import "\.\/([^"]+)"/g),
    ].map((match) => match[1] ?? "");
    expect(imports).toContain("themes/default.css");
    expect(imports.filter((file) => !ships.has(file))).toEqual([]);
  });

  it("never installs the app's own stylesheet", () => {
    /* The app's stylesheet imports index.css and holds the app's own CSS; an item
		   writing it would wipe whatever the app added, on every theme install. */
    const writers = items
      .flatMap((item) =>
        (item.files ?? []).map((file) => ({ item: item.name, file })),
      )
      .filter(({ file }) => file.path.split("/").pop()?.startsWith("globals."))
      .map(({ item }) => item);
    expect(writers).toEqual([]);
  });

  it("ships index.css with the css item, and each theme only its own file", () => {
    /* adire-ui theme switches by changing the theme line in index.css, so a theme
		   ships nothing else: installing a second one never changes the choice. */
    const css = items.find((item) => item.name === "css");
    const paths = css?.files?.map((file) => file.path) ?? [];
    expect(paths).toContain("src/css/index.css");
    const themes = items.filter((item) =>
      item.files?.some((file) => file.path.startsWith("src/css/themes/")),
    );
    expect(themes.length).toBeGreaterThan(0);
    const extras = themes.filter(
      (item) =>
        item.files?.length !== 1 ||
        item.files[0]?.path !== `src/css/themes/${item.name.slice(6)}.css`,
    );
    expect(extras.map((item) => item.name)).toEqual([]);
  });
});

describe("contracts a consumer can type against", () => {
  /* A type a component uses but does not export is one a consumer re-declares by
	   hand, and that copy drifts the moment the component changes. */
  const modules = sources.filter(
    (path) => /\.tsx?$/.test(path) && !/\.stories\.tsx$/.test(path),
  );
  const exported = (node: ts.Node) =>
    (ts.getCombinedModifierFlags(node as ts.Declaration) &
      ts.ModifierFlags.Export) !==
    0;

  it("exports every type an exported component, prop type or function uses", () => {
    const hidden: string[] = [];
    for (const path of modules) {
      const file = ts.createSourceFile(
        path,
        readFileSync(path, "utf8"),
        ts.ScriptTarget.Latest,
        true,
      );
      const local = new Map<string, ts.Node>();
      const shown = new Set<string>();
      for (const statement of file.statements) {
        if (
          ts.isInterfaceDeclaration(statement) ||
          ts.isTypeAliasDeclaration(statement)
        ) {
          local.set(statement.name.text, statement);
          if (exported(statement)) shown.add(statement.name.text);
        }
        if (
          ts.isExportDeclaration(statement) &&
          statement.exportClause &&
          ts.isNamedExports(statement.exportClause)
        ) {
          for (const element of statement.exportClause.elements)
            shown.add(element.name.text);
        }
      }
      const seen = new Set<string>();
      const walk = (node: ts.Node) => {
        if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
          const name = node.typeName.text;
          if (local.has(name) && !shown.has(name) && !seen.has(name)) {
            seen.add(name);
            hidden.push(`${path}: ${name}`);
            walk(local.get(name) as ts.Node);
          }
        }
        ts.forEachChild(node, walk);
      };
      for (const statement of file.statements) {
        if (!exported(statement)) continue;
        if (ts.isFunctionDeclaration(statement)) {
          for (const parameter of statement.parameters)
            if (parameter.type) walk(parameter.type);
          if (statement.type) walk(statement.type);
        }
        if (
          ts.isInterfaceDeclaration(statement) ||
          ts.isTypeAliasDeclaration(statement)
        )
          walk(statement);
      }
    }
    expect(hidden).toEqual([]);
  });

  it("names every set of words a prop accepts", () => {
    /* "start" | "end" written inline on a prop has no name to import. */
    const inline: string[] = [];
    for (const path of modules) {
      const file = ts.createSourceFile(
        path,
        readFileSync(path, "utf8"),
        ts.ScriptTarget.Latest,
        true,
      );
      const visit = (node: ts.Node, owner?: string) => {
        const name = ts.isInterfaceDeclaration(node) ? node.name.text : owner;
        if (
          name?.endsWith("Props") &&
          ts.isPropertySignature(node) &&
          node.type &&
          ts.isUnionTypeNode(node.type) &&
          node.type.types.filter(
            (type) =>
              ts.isLiteralTypeNode(type) && ts.isStringLiteral(type.literal),
          ).length >= 2
        )
          inline.push(`${path}: ${name}.${node.name.getText(file)}`);
        ts.forEachChild(node, (child) => visit(child, name));
      };
      visit(file);
    }
    expect(inline).toEqual([]);
  });
});

describe("the opt-in theme checks", () => {
  it("ship the variable list every theme declares today", () => {
    /* The checks read the list beside them in an app; a stale one passes a theme
		   that is missing a variable added since. */
    const light = new Set<string>();
    const dark = new Set<string>();
    for (const file of readdirSync("src/css/themes")) {
      if (!file.endsWith(".css")) continue;
      const css = readFileSync(join("src/css/themes", file), "utf8").replace(
        /\/\*[\s\S]*?\*\//g,
        "",
      );
      for (const match of css.matchAll(/(--[a-z0-9-]+)\s*:/g))
        light.add(match[1] as string);
      const block = css.split('\n[data-mode="dark"] {')[1]?.split("}")[0] ?? "";
      for (const match of block.matchAll(/(--[a-z0-9-]+)\s*:/g))
        dark.add(match[1] as string);
    }
    const shippedList = JSON.parse(
      readFileSync("src/css/theme-variables.json", "utf8"),
    ) as { light: string[]; dark: string[] };
    expect(dark.size).toBeGreaterThan(0);
    expect(shippedList).toEqual({
      light: [...light].sort(),
      dark: [...dark].sort(),
    });
  });
});

describe("the two registries", () => {
  it("ship no source file twice", () => {
    const owners = new Map<string, string[]>();
    for (const item of items)
      for (const file of item.files ?? [])
        owners.set(file.path, [...(owners.get(file.path) ?? []), item.id]);
    const twice = [...owners].filter(([, ids]) => ids.length > 1);
    expect(twice).toEqual([]);
  });

  it("never pull the regular twin into a Firebase item", () => {
    /* A Firebase table that brought the regular pagination along would install two
		   pagers, and the app would have no way to tell which one it imports. */
    const twins = ["data-table", "card-grid", "pagination", "paging"];
    const pulled: string[] = [];
    for (const item of items.filter((i) =>
      i.id.startsWith("@adire-ui-firebase/"),
    ))
      for (const id of closure(item.id))
        /* The twins and their stories exactly: a prefix would also catch shared parts
				   such as data-table-shared, which both tables install. */
        if (
          twins.some(
            (twin) =>
              id === `@adire-ui/${twin}` || id === `@adire-ui/${twin}-story`,
          )
        )
          pulled.push(`${item.id} -> ${id}`);
    expect(pulled).toEqual([]);
  });
});

describe("the two tiers", () => {
  it("keep base free of composite imports", () => {
    /* Each component in base is one element; the day it pulls in a component from the tier above, installing
		   a button starts fetching tables. */
    const upward: string[] = [];
    for (const file of readdirSync("src/base")) {
      if (!/\.tsx?$/.test(file) || file.endsWith(".stories.tsx")) continue;
      const source = readFileSync(join("src/base", file), "utf8");
      for (const [, imported] of source.matchAll(
        /from "@\/ui\/composites\/([a-z0-9-]+)"/g,
      ))
        upward.push(`${file} imports ${imported}`);
    }
    expect(upward).toEqual([]);
  });
});

describe("the agent skill", () => {
  const frontmatter = (path: string) => {
    const text = readFileSync(path, "utf8");
    return text.startsWith("---\n")
      ? text.slice(4, text.indexOf("\n---\n", 4))
      : "";
  };
  /* npx skills hides a skill marked internal, so apps get Adire UI's skill and never the maintainers'. */
  const isInternal = (path: string) =>
    /^metadata:\n\s+internal:\s*"?(true|1)"?\s*$/m.test(frontmatter(path));

  it("lists every component as the manifest describes it now", () => {
    expect(readFileSync(COMPONENTS_FILE, "utf8")).toBe(buildComponentsList());
  });

  it("ships every file in its folder", () => {
    const skill = items.find((item) => item.name === "skill");
    const listed = (skill?.files ?? []).map((file) => file.path).sort();
    expect(listed).toEqual(onDisk("skills/adire-ui").sort());
  });

  it("is offered by npx skills, and the maintainers' skills aren't", () => {
    const config = JSON.parse(readFileSync("../../skills.sh.json", "utf8")) as {
      paths: string[];
    };
    expect(config.paths).toEqual(["./packages/registry/skills"]);
    expect(frontmatter("skills/adire-ui/SKILL.md")).toMatch(
      /^name: adire-ui$/m,
    );
    expect(isInternal("skills/adire-ui/SKILL.md")).toBe(false);
    const maintainers = readdirSync("../../.claude/skills").map(
      (name) => `../../.claude/skills/${name}/SKILL.md`,
    );
    expect(maintainers.length).toBeGreaterThan(0);
    expect(maintainers.filter((path) => !isInternal(path))).toEqual([]);
  });
});
