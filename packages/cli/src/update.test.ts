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
import { runAdd } from "./add.js";
import { buildRegistry } from "./build.js";
import { readConfig } from "./config.js";
import type { Io } from "./prompt.js";
import { runRemove } from "./remove.js";
import { runList } from "./status.js";
import { runUpdate } from "./update.js";

function write(root: string, files: Record<string, string>): string {
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return root;
}

const fresh = (prefix: string) => mkdtempSync(join(tmpdir(), prefix));

const BUTTON_1 = `import { cn } from "@/lib/utils/cn";\nexport function Button() {\n  const size = "md";\n  const tone = "accent";\n  return null;\n}\n`;
const BUTTON_2 = `import { cn } from "@/lib/utils/cn";\nexport function Button() {\n  const size = "md";\n  const tone = "neutral";\n  return null;\n}\nexport const BUTTON = true;\n`;

interface Item {
  name: string;
  path: string;
  content: string;
  needs?: string[];
}

/** A registry release: cn plus the given items, built the way the real one is. */
function release(version: string, items: Item[]): string {
  const all: Item[] = [
    { name: "cn", path: "src/lib/cn.ts", content: "export const cn = 1;\n" },
    ...items,
  ];
  const root = write(fresh(`adire-ui-${version}-`), {
    "package.json": JSON.stringify({ version }),
    ...Object.fromEntries(all.map((item) => [item.path, item.content])),
    "registry.json": JSON.stringify({
      name: "adire-ui",
      items: all.map((item) => ({
        name: item.name,
        type: "registry:ui",
        title: item.name,
        description: item.name,
        registryDependencies: item.needs ?? [],
        files: [{ path: item.path, type: "registry:ui" }],
      })),
    }),
  });
  buildRegistry({ root, manifest: "registry.json", output: "r" });
  return join(root, "r");
}

const button = (content: string, path = "src/base/button.tsx"): Item => ({
  name: "button",
  path,
  content,
  needs: ["@adire-ui/cn"],
});
const badge: Item = {
  name: "badge",
  path: "src/base/badge.tsx",
  content: "export const Badge = 1;\n",
};

const v1 = release("0.1.0", [button(BUTTON_1), badge]);
const v2 = release("0.2.0", [button(BUTTON_2)]);
/* The release a version's tag would serve. */
const releases: Record<string, string> = { "0.1.0": v1, "0.2.0": v2 };
const fromTag = (version: string) => releases[version] ?? null;

const io = () => {
  const logs: string[] = [];
  const value: Io = {
    interactive: true,
    log: (message) => logs.push(message),
    select: async () => {
      throw new Error("no select expected");
    },
    pickMany: async () => null,
    confirm: async () => true,
  };
  return { io: value, logs };
};

/** An app with Adire UI set up and button and badge installed from 0.1.0. */
async function app(): Promise<string> {
  const root = write(fresh("adire-ui-app-"), {
    "package.json": JSON.stringify({
      dependencies: { react: "19" },
      packageManager: "npm@11.0.0",
    }),
    "adire-ui.json": JSON.stringify({
      theme: "sand",
      stylesheet: "src/styles.css",
      css: "src/adire-ui",
      ui: { dir: "src/ui", import: "@/ui" },
      lib: { dir: "src/lib", import: "@/lib" },
      installed: {},
    }),
  });
  expect(
    await runAdd(
      {
        cwd: root,
        registry: v1,
        items: ["button", "badge"],
        yes: true,
        install: () => true,
      },
      io().io,
    ),
  ).toBe(0);
  return root;
}

const read = (root: string, path: string) =>
  readFileSync(join(root, path), "utf8");
const BUTTON = "src/ui/base/button.tsx";

describe("adire-ui.json's record", () => {
  it("records each item's version and a hash of each file it wrote", async () => {
    const root = await app();
    const button = readConfig(root)?.installed.button;
    expect(button?.version).toBe("0.1.0");
    expect(Object.keys(button?.files ?? {})).toEqual([BUTTON]);
    expect(button?.files[BUTTON]).toMatch(/^[0-9a-f]{16}$/);
  });
});

describe("runUpdate", () => {
  const update = (
    root: string,
    extra: {
      dryRun?: boolean;
      overwrite?: boolean;
      releases?: (v: string) => string | null;
    } = {},
  ) => {
    const out = io();
    return runUpdate(
      {
        cwd: root,
        registry: v2,
        items: [],
        yes: true,
        install: () => true,
        releaseRegistry: extra.releases ?? fromTag,
        ...(extra.dryRun ? { dryRun: true } : {}),
        ...(extra.overwrite ? { overwrite: true } : {}),
      },
      out.io,
    ).then((code) => ({ code, logs: out.logs }));
  };

  it("replaces an unedited file and records the new version", async () => {
    const root = await app();
    const { code, logs } = await update(root);
    expect(code).toBe(0);
    expect(read(root, BUTTON)).toBe(
      BUTTON_2.replace("@/lib/utils", "@/lib/utils"),
    );
    expect(readConfig(root)?.installed.button?.version).toBe("0.2.0");
    expect(logs.join("\n")).toContain("badge is no longer part of Adire UI");
    expect(logs.at(-1)).toBe("Updated to Adire UI 0.2.0.");
  });

  it("merges Adire UI's changes into your edits when they touch lines apart (next-door lines conflict, as in Git)", async () => {
    const root = await app();
    writeFileSync(
      join(root, BUTTON),
      BUTTON_1.replace("Button()", "Button(props)"),
    );
    const { logs } = await update(root);
    expect(read(root, BUTTON)).toBe(
      BUTTON_2.replace("Button()", "Button(props)"),
    );
    expect(logs.join("\n")).toContain(
      "Merge Adire UI's changes into your edits",
    );
    expect(readConfig(root)?.installed.button?.version).toBe("0.2.0");
  });

  it("writes conflict markers where you and Adire UI changed the same line", async () => {
    const root = await app();
    writeFileSync(join(root, BUTTON), BUTTON_1.replace(`"accent"`, `"danger"`));
    const { logs } = await update(root);
    const merged = read(root, BUTTON);
    expect(merged).toContain(
      `<<<<<<< yours\n  const tone = "danger";\n=======\n  const tone = "neutral";\n>>>>>>> Adire UI 0.2.0\n`,
    );
    expect(merged).toContain("export const BUTTON = true;");
    expect(logs.at(-1)).toContain("Resolve the conflicts");
    expect(logs.at(-1)).toContain(BUTTON);
  });

  it("keeps an edited file, and the item's old version, when the installed release can't be read", async () => {
    const root = await app();
    const edited = BUTTON_1.replace(`"md"`, `"lg"`);
    writeFileSync(join(root, BUTTON), edited);
    const { logs } = await update(root, { releases: () => null });
    expect(read(root, BUTTON)).toBe(edited);
    expect(readConfig(root)?.installed.button?.version).toBe("0.1.0");
    expect(logs.join("\n")).toContain("--overwrite");
  });

  it("replaces an edited file with --overwrite, and changes nothing on a dry run", async () => {
    const root = await app();
    writeFileSync(join(root, BUTTON), "mine\n");
    await update(root, { dryRun: true });
    expect(read(root, BUTTON)).toBe("mine\n");
    expect(readConfig(root)?.installed.button?.version).toBe("0.1.0");
    await update(root, { overwrite: true });
    expect(read(root, BUTTON)).toBe(BUTTON_2);
  });

  it("replaces only the named items with --overwrite, not the ones they depend on", async () => {
    const root = await app();
    const CN = "src/lib/utils/cn.ts";
    writeFileSync(join(root, BUTTON), "mine\n");
    writeFileSync(join(root, CN), "my cn\n");
    await runUpdate(
      {
        cwd: root,
        registry: v2,
        items: ["button"],
        yes: true,
        overwrite: true,
        install: () => true,
        releaseRegistry: () => null,
      },
      io().io,
    );
    expect(read(root, BUTTON)).toBe(BUTTON_2);
    expect(read(root, CN)).toBe("my cn\n");
  });

  it("asks before recording new versions when no file changes", async () => {
    const root = await app();
    const out = io();
    const run = (value: Io) =>
      runUpdate(
        { cwd: root, registry: v2, items: ["cn"], install: () => true },
        value,
      );
    expect(await run({ ...out.io, confirm: async () => false })).toBe(1);
    expect(out.logs.join("\n")).toContain("adire-ui.json");
    expect(readConfig(root)?.installed.cn?.version).toBe("0.1.0");
    expect(await run({ ...out.io, interactive: false })).toBe(1);
    expect(readConfig(root)?.installed.cn?.version).toBe("0.1.0");
    expect(await run(out.io)).toBe(0);
    expect(readConfig(root)?.installed.cn?.version).toBe("0.2.0");
  });

  it("says when everything is up to date", async () => {
    const root = await app();
    await update(root);
    const again = await update(root);
    expect(again.logs.at(-1)).toBe(
      "Everything is up to date with Adire UI 0.2.0.",
    );
  });
});

describe("dropped and moved items", () => {
  const moved = release("0.3.0", [
    button(BUTTON_1, "src/composites/button.tsx"),
  ]);

  it("removes an item the registry no longer has, from the files it recorded", async () => {
    const root = await app();
    const out = io();
    expect(
      await runRemove(
        { cwd: root, registry: v2, items: ["badge"], yes: true },
        out.io,
      ),
    ).toBe(0);
    expect(existsSync(join(root, "src/ui/base/badge.tsx"))).toBe(false);
    expect(readConfig(root)?.installed).not.toHaveProperty("badge");
  });

  it("keeps a file remove would delete when another installed item records it", async () => {
    const root = await app();
    await runRemove(
      { cwd: root, registry: v2, items: ["button"], yes: true },
      io().io,
    );
    expect(existsSync(join(root, BUTTON))).toBe(false);
    expect(existsSync(join(root, "src/lib/utils/cn.ts"))).toBe(true);
  });

  const addMoved = (root: string) => {
    const out = io();
    return runAdd(
      {
        cwd: root,
        registry: moved,
        items: ["button"],
        yes: true,
        install: () => true,
      },
      out.io,
    ).then(() => out.logs.join("\n"));
  };
  const updateMoved = (root: string, overwrite = false) => {
    const out = io();
    return runUpdate(
      {
        cwd: root,
        registry: moved,
        items: ["button"],
        yes: true,
        install: () => true,
        releaseRegistry: fromTag,
        ...(overwrite ? { overwrite: true } : {}),
      },
      out.io,
    ).then(() => out.logs.join("\n"));
  };
  const NEW = "src/ui/composites/button.tsx";

  it("never changes or deletes a file you already have on add", async () => {
    const root = await app();
    const logs = await addMoved(root);
    expect(read(root, BUTTON)).toBe(BUTTON_1);
    expect(existsSync(join(root, NEW))).toBe(true);
    expect(logs).toContain(`${BUTTON}: npx adire-ui update deletes it`);
    const list = io();
    await runList({ cwd: root, registry: moved }, list.io);
    expect(list.logs[0]).toContain(`no longer ships ${BUTTON}`);
    expect(list.logs[0]).toMatch(/badge\s+0\.1\.0\s+no longer in the registry/);

    const upgraded = await app();
    await runAdd(
      {
        cwd: upgraded,
        registry: v2,
        items: ["button"],
        yes: true,
        install: () => true,
      },
      io().io,
    );
    expect(read(upgraded, BUTTON)).toBe(BUTTON_1);
  });

  it("deletes the old file of a moved item on update, and records only the new one", async () => {
    const root = await app();
    await updateMoved(root);
    expect(existsSync(join(root, BUTTON))).toBe(false);
    expect(
      Object.keys(readConfig(root)?.installed.button?.files ?? {}),
    ).toEqual([NEW]);
  });

  it("keeps an old file something still imports, even with --overwrite, naming who imports it", async () => {
    const root = await app();
    write(root, {
      "src/pages/home.tsx": `import { Button } from "@/ui/base/button";\n`,
      "src/ui/base/near.tsx": `export * from "./button.tsx";\n`,
    });
    const logs = await updateMoved(root, true);
    expect(existsSync(join(root, BUTTON))).toBe(true);
    expect(logs).toContain(
      `${BUTTON}: still imported by src/pages/home.tsx, src/ui/base/near.tsx`,
    );
    expect(readConfig(root)?.installed.button?.files).toHaveProperty(BUTTON);
  });

  it("keeps an old file you edited unless overwriting", async () => {
    const root = await app();
    writeFileSync(join(root, BUTTON), "mine\n");
    const logs = await updateMoved(root);
    expect(read(root, BUTTON)).toBe("mine\n");
    expect(logs).toContain(
      `${BUTTON}: has your edits; npx adire-ui update button --overwrite deletes it`,
    );
    await updateMoved(root, true);
    expect(existsSync(join(root, BUTTON))).toBe(false);
  });
});
