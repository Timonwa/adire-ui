import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { BuildError, buildRegistry, validateManifest } from "./build.js";

function makeRegistry(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "adire-ui-build-"));
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return root;
}

const item = (name: string, extra: Record<string, unknown> = {}) => ({
  name,
  type: "registry:ui",
  title: name,
  description: `The ${name}.`,
  files: [{ path: `src/base/${name}.tsx`, type: "registry:ui" }],
  ...extra,
});

const sources = {
  "src/base/button.tsx": `/* kept */\nexport const Button = 1;\n`,
  "src/lib/cn.ts": "export const cn = 1;\n",
};

const manifest = (items: unknown[]) =>
  JSON.stringify({ name: "adire-ui", homepage: "https://example.com", items });

const readJson = (path: string): unknown =>
  JSON.parse(readFileSync(path, "utf8"));

describe("buildRegistry", () => {
  it("writes each item with its files' contents, exactly, and an index without them", () => {
    const root = makeRegistry({
      ...sources,
      "registry.json": manifest([
        item("button", {
          registryDependencies: ["@adire-ui/cn"],
          dependencies: ["clsx"],
        }),
        {
          ...item("cn"),
          type: "registry:lib",
          files: [{ path: "src/lib/cn.ts", type: "registry:lib" }],
        },
      ]),
    });
    const result = buildRegistry({
      root,
      manifest: "registry.json",
      output: "r",
    });

    expect(result).toEqual({ items: 2, outputDir: "r" });
    expect(readJson(join(root, "r/button.json"))).toEqual({
      name: "button",
      type: "registry:ui",
      title: "button",
      description: "The button.",
      dependencies: ["clsx"],
      registryDependencies: ["@adire-ui/cn"],
      files: [
        {
          path: "src/base/button.tsx",
          type: "registry:ui",
          content: `/* kept */\nexport const Button = 1;\n`,
        },
      ],
    });
    const index = readJson(join(root, "r/registry.json"));
    expect(index).toMatchObject({
      name: "adire-ui",
      homepage: "https://example.com",
    });
    expect(JSON.stringify(index)).not.toContain('"content"');
  });

  it("removes items deleted since the last build, but leaves other builds' folders", () => {
    const root = makeRegistry({
      ...sources,
      "registry.json": manifest([
        item("button"),
        item("removed", {
          files: [{ path: "src/base/button.tsx", type: "registry:ui" }],
        }),
      ]),
      "r/firebase/table.json": "{}",
      "r/notes.json": "mine",
    });
    buildRegistry({ root, manifest: "registry.json", output: "r" });
    expect(existsSync(join(root, "r/removed.json"))).toBe(true);
    writeFileSync(join(root, "registry.json"), manifest([item("button")]));
    buildRegistry({ root, manifest: "registry.json", output: "r" });
    expect(existsSync(join(root, "r/removed.json"))).toBe(false);
    expect(existsSync(join(root, "r/button.json"))).toBe(true);
    expect(existsSync(join(root, "r/firebase/table.json"))).toBe(true);
    /* A file no build wrote stays. */
    expect(readFileSync(join(root, "r/notes.json"), "utf8")).toBe("mine");
  });

  it("refuses a folder that holds the manifest or a package.json, and leaves it alone", () => {
    const files = {
      ...sources,
      "registry.json": manifest([item("button")]),
      "package.json": "{}",
      "tsconfig.json": "{}",
      "app/package.json": "{}",
    };
    const root = makeRegistry(files);
    for (const output of [".", "./", "app"]) {
      expect(() =>
        buildRegistry({ root, manifest: "registry.json", output }),
      ).toThrow("holds your project's own files");
    }
    for (const [path, content] of Object.entries(files))
      expect(readFileSync(join(root, path), "utf8")).toBe(content);
    expect(existsSync(join(root, "button.json"))).toBe(false);

    /* The manifest's folder is refused even with no package.json beside it. */
    const bare = makeRegistry({
      ...sources,
      "registry.json": manifest([item("button")]),
    });
    expect(() =>
      buildRegistry({ root: bare, manifest: "registry.json", output: "." }),
    ).toThrow("holds your project's own files");
  });

  it("records the version of the package.json nearest the manifest", () => {
    const root = makeRegistry({
      ...sources,
      "package.json": JSON.stringify({ version: "0.2.0" }),
      "registry.json": manifest([item("button")]),
      "firebase/registry.json": manifest([item("button")]),
    });
    buildRegistry({ root, manifest: "registry.json", output: "r" });
    expect(readJson(join(root, "r/registry.json"))).toMatchObject({
      version: "0.2.0",
    });
    /* A manifest in a sub-folder takes the package's version too. */
    buildRegistry({
      root,
      manifest: "firebase/registry.json",
      output: "r/firebase",
    });
    expect(readJson(join(root, "r/firebase/registry.json"))).toMatchObject({
      version: "0.2.0",
    });
  });

  it("records no version when the registry has no package.json", () => {
    const root = makeRegistry({
      ...sources,
      "registry.json": manifest([item("button")]),
    });
    buildRegistry({ root, manifest: "registry.json", output: "r" });
    expect(readJson(join(root, "r/registry.json"))).not.toHaveProperty(
      "version",
    );
  });

  it("writes nothing when the manifest has problems", () => {
    const root = makeRegistry({ "registry.json": manifest([item("button")]) });
    expect(() =>
      buildRegistry({ root, manifest: "registry.json", output: "r" }),
    ).toThrow(BuildError);
    expect(() =>
      buildRegistry({ root, manifest: "registry.json", output: "r" }),
    ).toThrow("The registry has 1 problem:");
    expect(existsSync(join(root, "r"))).toBe(false);
  });
});

describe("validateManifest", () => {
  const root = makeRegistry(sources);
  const problemsFor = (items: unknown[]) =>
    validateManifest(JSON.parse(manifest(items)), root);

  it("accepts a valid manifest", () => {
    expect(problemsFor([item("button")])).toEqual([]);
  });

  it("reports every problem at once", () => {
    const problems = problemsFor([
      item("button"),
      item("button"),
      { ...item("Bad Name"), title: "" },
      {
        ...item("ghost"),
        files: [{ path: "src/base/ghost.tsx", type: "registry:ui" }],
      },
      {
        ...item("escape"),
        files: [{ path: "../outside.tsx", type: "registry:ui" }],
      },
      { ...item("odd"), type: "registry:widget", files: [] },
    ]);
    expect(problems).toEqual([
      `"button" is listed twice.`,
      `"Bad Name": "name" must be a lowercase, hyphenated name.`,
      `"Bad Name": "title" is missing.`,
      `"Bad Name": src/base/Bad Name.tsx doesn't exist.`,
      `"ghost": src/base/ghost.tsx doesn't exist.`,
      `"escape": ../outside.tsx is outside the registry.`,
      `"odd": unknown "type" "registry:widget".`,
      `"odd": "files" must list at least one file.`,
    ]);
  });

  it("requires namespaced dependencies, and resolves the registry's own", () => {
    expect(
      problemsFor([
        item("button", {
          registryDependencies: ["cn", "@adire-ui/missing", "@other/thing"],
        }),
      ]),
    ).toEqual([
      `"button": dependency "cn" must be namespaced, like "@adire-ui/cn".`,
      `"button": dependency "@adire-ui/missing" isn't in this registry.`,
    ]);
  });
});
