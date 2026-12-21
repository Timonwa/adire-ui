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
  const root = mkdtempSync(join(tmpdir(), "adire-build-"));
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
  files: [{ path: `registry/base/${name}.tsx`, type: "registry:ui" }],
  ...extra,
});

const sources = {
  "registry/base/button.tsx": `/* kept */\nexport const Button = 1;\n`,
  "registry/lib/cn.ts": "export const cn = 1;\n",
};

const manifest = (items: unknown[]) =>
  JSON.stringify({ name: "adire", homepage: "https://example.com", items });

const readJson = (path: string): unknown =>
  JSON.parse(readFileSync(path, "utf8"));

describe("buildRegistry", () => {
  it("writes each item with its files' contents, exactly, and an index without them", () => {
    const root = makeRegistry({
      ...sources,
      "registry.json": manifest([
        item("button", {
          registryDependencies: ["@adire/cn"],
          dependencies: ["clsx"],
        }),
        {
          ...item("cn"),
          type: "registry:lib",
          files: [{ path: "registry/lib/cn.ts", type: "registry:lib" }],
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
      registryDependencies: ["@adire/cn"],
      files: [
        {
          path: "registry/base/button.tsx",
          type: "registry:ui",
          content: `/* kept */\nexport const Button = 1;\n`,
        },
      ],
    });
    const index = readJson(join(root, "r/registry.json"));
    expect(index).toMatchObject({
      name: "adire",
      homepage: "https://example.com",
    });
    expect(JSON.stringify(index)).not.toContain('"content"');
  });

  it("removes items deleted since the last build, but leaves other builds' folders", () => {
    const root = makeRegistry({
      ...sources,
      "registry.json": manifest([item("button")]),
      "r/removed.json": "{}",
      "r/firebase/table.json": "{}",
    });
    buildRegistry({ root, manifest: "registry.json", output: "r" });
    expect(existsSync(join(root, "r/removed.json"))).toBe(false);
    expect(existsSync(join(root, "r/firebase/table.json"))).toBe(true);
  });

  it("writes a release into its own folder and records the version", () => {
    const root = makeRegistry({
      ...sources,
      "registry.json": manifest([item("button")]),
    });
    const result = buildRegistry({
      root,
      manifest: "registry.json",
      output: "r",
      release: "0.2.0",
    });
    expect(result.outputDir).toBe("r/0.2.0");
    expect(readJson(join(root, "r/0.2.0/registry.json"))).toMatchObject({
      version: "0.2.0",
    });
    expect(existsSync(join(root, "r/0.2.0/button.json"))).toBe(true);
  });

  it("writes nothing when the manifest has problems", () => {
    const root = makeRegistry({ "registry.json": manifest([item("button")]) });
    expect(() =>
      buildRegistry({ root, manifest: "registry.json", output: "r" }),
    ).toThrow(BuildError);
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
        files: [{ path: "registry/base/ghost.tsx", type: "registry:ui" }],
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
      `"Bad Name": registry/base/Bad Name.tsx doesn't exist.`,
      `"ghost": registry/base/ghost.tsx doesn't exist.`,
      `"escape": ../outside.tsx is outside the registry.`,
      `"odd": unknown "type" "registry:widget".`,
      `"odd": "files" must list at least one file.`,
    ]);
  });

  it("requires namespaced dependencies, and resolves the registry's own", () => {
    expect(
      problemsFor([
        item("button", {
          registryDependencies: ["cn", "@adire/missing", "@other/thing"],
        }),
      ]),
    ).toEqual([
      `"button": dependency "cn" must be namespaced, like "@adire/cn".`,
      `"button": dependency "@adire/missing" isn't in this registry.`,
    ]);
  });
});
