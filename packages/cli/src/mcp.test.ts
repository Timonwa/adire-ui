import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { hashContent, writeConfig, type AdireUiConfig } from "./config.js";
import {
  handleMessage,
  HANDSHAKE_VERSIONS,
  PROTOCOL_VERSIONS,
  runMcp,
} from "./mcp.js";
import type { McpOptions } from "./mcp-tool.js";

/* The registry's own build, so these answer from the real components. */
const REGISTRY = fileURLToPath(new URL("../../registry/r", import.meta.url));
const DEFAULT_THEME = fileURLToPath(
  new URL("../../registry/src/css/themes/default.css", import.meta.url),
);

const empty = () => mkdtempSync(join(tmpdir(), "adire-ui-mcp-"));

function app(overrides: Partial<AdireUiConfig> = {}): string {
  const dir = empty();
  writeConfig(dir, {
    theme: "default",
    stylesheet: "src/app.css",
    css: "src/adire-ui",
    ui: { dir: "src/components/ui", import: "~/components/ui" },
    lib: { dir: "src/lib", import: "~/lib" },
    installed: { button: { version: "0.1.0", files: {} } },
    ...overrides,
  });
  return dir;
}

let nextId = 1;
async function call(
  cwd: string,
  name: string,
  args: Record<string, unknown> = {},
  registry = REGISTRY,
  options: Partial<McpOptions> = {},
) {
  const response = await handleMessage(
    {
      jsonrpc: "2.0",
      id: nextId++,
      method: "tools/call",
      params: { name, arguments: args },
    },
    { cwd, registry, ...options },
  );
  const result = response?.result as {
    content: { type: string; text: string }[];
    isError?: boolean;
  };
  const text = result.content[0]?.text ?? "";
  return {
    isError: result.isError === true,
    text,
    json: () => JSON.parse(text) as Record<string, unknown>,
  };
}

interface Prop {
  name: string;
  type: string;
  values?: string[];
  required: boolean;
  default?: string;
  description?: string;
}

describe("the protocol", () => {
  const options = { cwd: empty(), registry: REGISTRY };

  it("agrees on a protocol version the client asks for, else offers the newest", async () => {
    const asked = await handleMessage(
      {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: { protocolVersion: "2025-06-18" },
      },
      options,
    );
    expect(asked?.result).toMatchObject({
      protocolVersion: "2025-06-18",
      capabilities: { tools: {} },
      serverInfo: { name: "adire-ui" },
    });
    const unknown = await handleMessage(
      {
        jsonrpc: "2.0",
        id: 2,
        method: "initialize",
        params: { protocolVersion: "1999-01-01" },
      },
      options,
    );
    expect(unknown?.result).toMatchObject({
      protocolVersion: HANDSHAKE_VERSIONS[0],
    });
  });

  const modern = (
    method: string,
    params: Record<string, unknown> = {},
    version = "2026-07-28",
  ) =>
    handleMessage(
      {
        jsonrpc: "2.0",
        id: 1,
        method,
        params: {
          ...params,
          _meta: {
            "io.modelcontextprotocol/protocolVersion": version,
            "io.modelcontextprotocol/clientCapabilities": {},
          },
        },
      },
      options,
    );

  it("answers the versions that name themselves on every request, with no handshake", async () => {
    const identity = {
      "io.modelcontextprotocol/serverInfo": { name: "adire-ui" },
    };
    const discovered = await modern("server/discover");
    expect(discovered?.result).toMatchObject({
      resultType: "complete",
      supportedVersions: PROTOCOL_VERSIONS,
      capabilities: { tools: {} },
      instructions: expect.stringContaining("list_components"),
      ttlMs: expect.any(Number),
      cacheScope: "public",
      _meta: identity,
    });
    const listed = await modern("tools/list");
    expect(listed?.result).toMatchObject({
      resultType: "complete",
      ttlMs: expect.any(Number),
      cacheScope: "public",
    });
    const called = await modern("tools/call", {
      name: "list_components",
      arguments: { query: "button" },
    });
    expect(called?.result).toMatchObject({
      resultType: "complete",
      _meta: identity,
    });
    expect((await modern("ping"))?.error?.code).toBe(-32601);
    expect((await modern("initialize"))?.error?.code).toBe(-32601);
  });

  it("names the versions it speaks when asked for another, and refuses a request with none", async () => {
    const other = await modern("tools/list", {}, "2030-01-01");
    expect(other?.error).toMatchObject({
      code: -32022,
      data: { supported: PROTOCOL_VERSIONS, requested: "2030-01-01" },
    });
    const bare = await handleMessage(
      { jsonrpc: "2.0", id: 1, method: "server/discover" },
      options,
    );
    expect(bare?.error?.code).toBe(-32602);
  });

  it("keeps older clients' answers as their version has them", async () => {
    const listed = await handleMessage(
      { jsonrpc: "2.0", id: 1, method: "tools/list" },
      options,
    );
    expect(Object.keys(listed?.result as object)).toEqual(["tools"]);
  });

  it("tells the model to build from Adire UI's components and tokens", async () => {
    const response = await handleMessage(
      { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
      options,
    );
    const { instructions } = response?.result as { instructions: string };
    expect(instructions).toContain("list_components");
    expect(instructions).toContain("show the person the plan");
  });

  it("answers no notification, and says when a method doesn't exist", async () => {
    await expect(
      handleMessage(
        { jsonrpc: "2.0", method: "notifications/initialized" },
        options,
      ),
    ).resolves.toBeNull();
    const missing = await handleMessage(
      { jsonrpc: "2.0", id: 3, method: "resources/list" },
      options,
    );
    expect(missing?.error?.code).toBe(-32601);
    const invalid = await handleMessage({ jsonrpc: "2.0", id: 4 }, options);
    expect(invalid?.error?.code).toBe(-32600);
  });

  it("lists its tools, and says which ones change the app", async () => {
    const response = await handleMessage(
      { jsonrpc: "2.0", id: 1, method: "tools/list" },
      options,
    );
    const { tools } = response?.result as {
      tools: { name: string; annotations: { readOnlyHint: boolean } }[];
    };
    const names = (readOnly: boolean) =>
      tools
        .filter((tool) => tool.annotations.readOnlyHint === readOnly)
        .map((tool) => tool.name);
    expect(names(true)).toEqual([
      "list_components",
      "get_component",
      "get_tokens",
      "get_docs",
      "doctor",
    ]);
    expect(names(false)).toEqual([
      "setup",
      "add",
      "update",
      "remove",
      "set_theme",
    ]);
  });

  it("names what a tool takes when an argument is wrong", async () => {
    const misspelled = await call(empty(), "get_tokens", { mode: "drak" });
    expect(misspelled.isError).toBe(true);
    expect(misspelled.text).toContain("light, dark");
    const unknown = await call(empty(), "list_components", { search: "table" });
    expect(unknown.text).toContain("query");
    const missing = await call(empty(), "get_component");
    expect(missing.text).toContain('"name"');
    const outside = await call(empty(), "doctor", { dir: "../.." });
    expect(outside.text).toContain("inside");
  });

  it("stays in its folder when a link there leads out", async () => {
    const cwd = empty();
    symlinkSync(empty(), join(cwd, "elsewhere"), "junction");
    const outside = await call(cwd, "doctor", { dir: "elsewhere" });
    expect(outside.isError).toBe(true);
    expect(outside.text).toContain("inside");
  });

  it("refuses a tool it doesn't have", async () => {
    const response = await handleMessage(
      {
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: "delete_everything" },
      },
      options,
    );
    expect(response?.error?.code).toBe(-32602);
  });

  it("speaks one JSON message per line over stdio, and survives a broken line", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    let written = "";
    output.on("data", (chunk: Buffer) => (written += chunk.toString()));
    const done = runMcp(options, input, output);
    input.write("not json\n");
    input.write(
      `${JSON.stringify({ jsonrpc: "2.0", id: 7, method: "ping" })}\n`,
    );
    input.end();
    await expect(done).resolves.toBe(0);
    const lines = written
      .trim()
      .split("\n")
      .map(
        (line) => JSON.parse(line) as { id: unknown; error?: { code: number } },
      );
    expect(lines).toContainEqual(
      expect.objectContaining({
        id: null,
        error: expect.objectContaining({ code: -32700 }),
      }),
    );
    expect(lines).toContainEqual({ jsonrpc: "2.0", id: 7, result: {} });
  });

  it("sends no answer for a call the client cancelled", async () => {
    const cwd = app({ installed: {} });
    writeFileSync(join(cwd, "package.json"), "{}");
    const input = new PassThrough();
    const output = new PassThrough();
    let written = "";
    output.on("data", (chunk: Buffer) => (written += chunk.toString()));
    const done = runMcp({ cwd, registry: REGISTRY }, input, output);
    const send = (message: object) =>
      input.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
    send({
      id: 1,
      method: "tools/call",
      params: { name: "add", arguments: { items: ["badge"] } },
    });
    send({ method: "notifications/cancelled", params: { requestId: 1 } });
    send({ id: 2, method: "ping" });
    input.end();
    await done;
    const ids = written
      .trim()
      .split("\n")
      .map((line) => (JSON.parse(line) as { id: number }).id);
    expect(ids).toEqual([2]);
  });
});

describe("list_components", () => {
  it("lists components with their tier, and leaves out story items", async () => {
    const items = (
      await call(empty(), "list_components")
    ).json() as unknown as {
      name: string;
      tier: string;
    }[];
    expect(items).toContainEqual(
      expect.objectContaining({ name: "button", tier: "base" }),
    );
    expect(items).toContainEqual(
      expect.objectContaining({ name: "data-table", tier: "composites" }),
    );
    expect(items.some((item) => item.name.endsWith("-story"))).toBe(false);
  });

  it("includes the Firebase twins under their namespace", async () => {
    const items = (
      await call(empty(), "list_components", { query: "firestore table" })
    ).json() as unknown as {
      name: string;
    }[];
    expect(items.map((item) => item.name)).toContain(
      "@adire-ui-firebase/data-table",
    );
  });

  it("filters by tier and by words", async () => {
    const base = (
      await call(empty(), "list_components", { tier: "base" })
    ).json() as unknown as {
      tier: string;
    }[];
    expect(base.length).toBeGreaterThan(0);
    expect(base.every((item) => item.tier === "base")).toBe(true);
    const themes = (
      await call(empty(), "list_components", { tier: "theme" })
    ).json() as unknown as {
      name: string;
    }[];
    expect(themes.map((item) => item.name)).toContain("theme-default");
    expect(themes.map((item) => item.name)).not.toContain("theme-mode-toggle");
  });

  it("finds a component by the words people use for it", async () => {
    const first = async (query: string) =>
      (
        (
          await call(empty(), "list_components", { query })
        ).json() as unknown as { name: string }[]
      )[0]?.name;
    await expect(first("confirm before delete")).resolves.toBe("alert-dialog");
    await expect(first("dropdown")).resolves.toBe("select");
    await expect(first("notifications")).resolves.toBe("toast");
    await expect(first("date picker")).resolves.toBe("date-input");
    await expect(first("data table")).resolves.toBe("data-table");
    const nothing = await call(empty(), "list_components", {
      query: "spreadsheet formula",
    });
    expect(nothing.isError).toBe(true);
  });

  it("keeps the whole list short enough for a tool to show", async () => {
    const { text } = await call(app(), "list_components");
    expect(text.length).toBeLessThan(30_000);
  });

  it("says what this app has installed", async () => {
    const items = (
      await call(app(), "list_components", { tier: "base" })
    ).json() as unknown as {
      name: string;
      installed?: boolean;
    }[];
    expect(items.find((item) => item.name === "button")?.installed).toBe(true);
    expect(
      items.find((item) => item.name === "badge")?.installed,
    ).toBeUndefined();
  });
});

describe("get_component", () => {
  it("gives each prop's type, values, default and description", async () => {
    const button = (
      await call(empty(), "get_component", { name: "button" })
    ).json();
    const [component] = button.components as {
      name: string;
      props: Prop[];
      passesThrough: string[];
    }[];
    expect(component?.name).toBe("Button");
    expect(component?.passesThrough).toEqual(["button", "a"]);
    const tone = component?.props.find((prop) => prop.name === "tone");
    expect(tone).toMatchObject({
      type: "ButtonTone",
      required: false,
      description: "The color family, such as `primary` or `danger`",
    });
    expect(tone?.values).toContain("danger");
    expect(component?.props.find((prop) => prop.name === "size")?.default).toBe(
      '"md"',
    );
    expect(
      component?.props.find((prop) => prop.name === "children")?.required,
    ).toBe(true);
    /* A native prop is listed when the story documents it. */
    expect(
      component?.props.find((prop) => prop.name === "disabled"),
    ).toBeDefined();
  });

  it("gives the install command, and the import through this app's aliases", async () => {
    const badge = (
      await call(app(), "get_component", { name: "badge" })
    ).json();
    expect(badge).toMatchObject({
      install: "npx adire-ui add badge",
      import: "~/components/ui/base/badge",
    });
    const outside = (
      await call(empty(), "get_component", { name: "button" })
    ).json();
    expect(outside.import).toBe("@/ui/base/button");
    expect(outside.setup).toContain("Call setup first");
  });

  it("lists the examples and the tested behavior, with code and source only on request", async () => {
    const plain = (
      await call(empty(), "get_component", { name: "button" })
    ).json();
    const examples = plain.examples as {
      name: string;
      shows: string;
      code?: string;
    }[];
    expect(examples[0]).toMatchObject({ name: "Default" });
    expect(examples.every((example) => example.code === undefined)).toBe(true);
    expect(plain.files).toBeUndefined();
    expect(plain.behavior).toBeUndefined();

    const full = (
      await call(app(), "get_component", {
        name: "button",
        example: "default",
        behavior: true,
        source: true,
      })
    ).json();
    /* JSX an app can paste, with the imports beside it under this app's aliases. */
    expect(full.examples).toEqual([
      expect.objectContaining({
        name: "Default",
        code: "<Button>Dye the cloth</Button>",
      }),
    ]);
    expect((full.behavior as string[]).length).toBeGreaterThan(0);
    expect(full.exampleSetup).toContain('from "~/components/ui/base/button"');
    expect(full.exampleSetup).not.toContain('from "@/');
    expect(plain.exampleSetup).toBeUndefined();
    const [file] = full.files as { path: string; content: string }[];
    expect(file?.path).toBe("src/base/button.tsx");
    expect(file?.content).toContain('from "~/lib/utils/scales"');
    expect(file?.content).not.toContain('from "@/');
  });

  it("reads a Firebase twin by its full name", async () => {
    const twin = (
      await call(empty(), "get_component", {
        name: "@adire-ui-firebase/pagination",
      })
    ).json();
    expect(twin.install).toBe("npx adire-ui add @adire-ui-firebase/pagination");
    expect(twin.import).toBe("@/ui/composites/pagination-firebase");
  });

  it("tells the model when a name doesn't exist", async () => {
    /* A name no component will ever take: "carousel" served here until Carousel shipped. */
    const result = await call(empty(), "get_component", {
      name: "no-such-component",
    });
    expect(result.isError).toBe(true);
    expect(result.text).toContain("list_components");
    const close = await call(empty(), "get_component", { name: "buton" });
    expect(close.text).toContain("Did you mean button");
  });

  it("gives a helper's signature and types, and a component's parts to style", async () => {
    const hook = (
      await call(empty(), "get_component", { name: "list-controls" })
    ).json();
    expect(hook.functions).toContainEqual(
      expect.objectContaining({
        name: "useListControls",
        signature: expect.stringContaining("config: UseListControlsConfig"),
      }),
    );
    expect((hook.types as string[]).join("\n")).toContain(
      "type UseListControlsConfig",
    );
    const card = (
      await call(empty(), "get_component", { name: "card" })
    ).json();
    expect(card.slots).toContainEqual({
      slot: "card-title",
      part: expect.any(String),
    });
  });

  it("describes the version the app has, and says which files were edited", async () => {
    const dir = app({
      installed: {
        badge: {
          version: "0.1.0",
          files: { "src/badge.tsx": hashContent("old"), "src/gone.tsx": "x" },
        },
      },
    });
    mkdirSync(join(dir, "src"), { recursive: true });
    writeFileSync(join(dir, "src/badge.tsx"), "changed");
    const old = empty();
    writeFileSync(
      join(old, "badge.json"),
      JSON.stringify({
        name: "badge",
        description: "The badge as it was.",
        files: [{ path: "src/base/badge.tsx", type: "x", content: "" }],
      }),
    );
    const badge = (
      await call(dir, "get_component", { name: "badge" }, REGISTRY, {
        releaseRegistry: () => old,
      })
    ).json();
    expect(badge).toMatchObject({
      about: "The badge as it was.",
      version: "0.1.0",
      installed: [
        { path: "src/badge.tsx", state: expect.stringContaining("edited") },
        { path: "src/gone.tsx", state: "missing" },
      ],
    });
    /* With no release to read, it says the facts are from another version. */
    const newest = (
      await call(dir, "get_component", { name: "badge" }, REGISTRY, {
        releaseRegistry: () => null,
      })
    ).json();
    expect(newest.note).toContain("0.1.0");
  });

  it("reports a registry it can't read as that, not as a missing item or theme", async () => {
    const server = createServer((_, response) => {
      response.statusCode = 500;
      response.end();
    });
    await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
    const { port } = server.address() as AddressInfo;
    const registry = `http://127.0.0.1:${port}/r`;
    try {
      for (const [tool, args] of [
        ["get_component", { name: "button" }],
        ["get_tokens", { theme: "sand" }],
      ] as const) {
        const result = await call(empty(), tool, args, registry);
        expect(result.isError).toBe(true);
        expect(result.text).toContain("answered 500");
        expect(result.text).not.toContain("list_components");
      }
    } finally {
      server.close();
    }
  });
});

describe("get_tokens", () => {
  it("gives the default theme's variables as the CSS declares them, and the word sets on request", async () => {
    const plain = (await call(empty(), "get_tokens")).json();
    expect(plain.wordSets).toBeUndefined();
    const tokens = (
      await call(empty(), "get_tokens", { wordSets: true })
    ).json();
    expect(tokens).toMatchObject({ theme: "default", mode: "light" });
    const values = tokens.tokens as Record<string, string>;
    expect(values["--accent"]).toBeDefined();
    expect(values["--radius"]).toBeDefined();
    expect(tokens.wordSets).toMatchObject({
      SIZES: expect.arrayContaining(["sm", "md", "lg"]),
      TONES: expect.arrayContaining(["danger"]),
    });
  });

  it("builds dark on light, as the cascade does, and filters by group", async () => {
    const light = (
      await call(empty(), "get_tokens", { group: "accent" })
    ).json();
    const dark = (
      await call(empty(), "get_tokens", { group: "accent", mode: "dark" })
    ).json();
    const lightValues = light.tokens as Record<string, string>;
    const darkValues = dark.tokens as Record<string, string>;
    expect(
      Object.keys(lightValues).every((name) => name.startsWith("--accent")),
    ).toBe(true);
    expect(darkValues["--accent"]).not.toBe(lightValues["--accent"]);
    const all = (await call(empty(), "get_tokens", { mode: "dark" })).json();
    /* Radius isn't redeclared for dark, so it carries over from light. */
    expect((all.tokens as Record<string, string>)["--radius"]).toBeDefined();
  });

  it("reads the app's own theme file, so an edited or custom theme shows as it is", async () => {
    const dir = app({ theme: "harvest" });
    mkdirSync(join(dir, "src/adire-ui/themes"), { recursive: true });
    const css = readFileSync(DEFAULT_THEME, "utf8").replace(
      /--accent:[^;]+;/,
      "--accent: #7a3e1d;",
    );
    writeFileSync(join(dir, "src/adire-ui/themes/harvest.css"), css);
    const tokens = (await call(dir, "get_tokens", { group: "accent" })).json();
    expect(tokens).toMatchObject({
      theme: "harvest",
      from: "src/adire-ui/themes/harvest.css",
    });
    expect((tokens.tokens as Record<string, string>)["--accent"]).toBe(
      "#7a3e1d",
    );
  });

  it("names the groups when none match", async () => {
    const result = await call(empty(), "get_tokens", { group: "colour" });
    expect(result.isError).toBe(true);
    expect(result.text).toContain("accent");
  });

  it("tells the model when a theme doesn't exist", async () => {
    const result = await call(empty(), "get_tokens", { theme: "neon" });
    expect(result.isError).toBe(true);
    expect(result.text).toContain('"neon"');
  });
});
