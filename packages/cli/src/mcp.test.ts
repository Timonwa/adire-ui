import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { writeConfig, type AdireUiConfig } from "./config.js";
import { handleMessage, PROTOCOL_VERSIONS, runMcp } from "./mcp.js";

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
) {
  const response = await handleMessage(
    {
      jsonrpc: "2.0",
      id: nextId++,
      method: "tools/call",
      params: { name, arguments: args },
    },
    { cwd, registry },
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
      protocolVersion: PROTOCOL_VERSIONS[0],
    });
  });

  it("tells the model to build from Adire UI's components and tokens", async () => {
    const response = await handleMessage(
      { jsonrpc: "2.0", id: 1, method: "initialize", params: {} },
      options,
    );
    const { instructions } = response?.result as { instructions: string };
    expect(instructions).toContain("list_components");
    expect(instructions).toContain("npx adire-ui add");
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

  it("lists its three read-only tools", async () => {
    const response = await handleMessage(
      { jsonrpc: "2.0", id: 1, method: "tools/list" },
      options,
    );
    const { tools } = response?.result as {
      tools: { name: string; annotations: { readOnlyHint: boolean } }[];
    };
    expect(tools.map((tool) => tool.name)).toEqual([
      "list_components",
      "get_component",
      "get_tokens",
    ]);
    expect(tools.every((tool) => tool.annotations.readOnlyHint)).toBe(true);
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
      await call(empty(), "list_components", { query: "firestore" })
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

  it("says what this app has installed", async () => {
    const items = (
      await call(app(), "list_components", { tier: "base" })
    ).json() as unknown as {
      name: string;
      installed: boolean;
    }[];
    expect(items.find((item) => item.name === "button")?.installed).toBe(true);
    expect(items.find((item) => item.name === "badge")?.installed).toBe(false);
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
    const button = (
      await call(app(), "get_component", { name: "button" })
    ).json();
    expect(button).toMatchObject({
      install: "npx adire-ui add button",
      import: "~/components/ui/base/button",
      installed: true,
    });
    const outside = (
      await call(empty(), "get_component", { name: "button" })
    ).json();
    expect(outside.import).toBe("@/ui/base/button");
    expect(outside.note).toContain("npx adire-ui init");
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
    expect(plain.guarantees).toContainEqual(
      expect.objectContaining({ name: "KeyboardActivates" }),
    );

    const full = (
      await call(app(), "get_component", {
        name: "button",
        examples: true,
        source: true,
      })
    ).json();
    /* JSX an app can paste, with the imports beside it under this app's aliases. */
    expect((full.examples as { code: string }[])[0]?.code).toBe(
      '<Button tone="primary" onClick={() => {}}>\n  Dye the cloth\n</Button>',
    );
    expect(full.exampleSetup).toContain('from "~/components/ui/base/button"');
    expect(full.exampleSetup).not.toContain('from "@/');
    expect(plain.exampleSetup).toBeUndefined();
    const [file] = full.files as { path: string; content: string }[];
    expect(file?.path).toBe("src/base/button.tsx");
    expect(file?.content).toContain('from "~/lib/utils/cn"');
    expect(file?.content).not.toContain('from "@/lib/utils/cn"');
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
  it("gives the default theme's variables as the CSS declares them, and the word sets", async () => {
    const tokens = (await call(empty(), "get_tokens")).json();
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

  it("tells the model when a theme doesn't exist", async () => {
    const result = await call(empty(), "get_tokens", { theme: "neon" });
    expect(result.isError).toBe(true);
    expect(result.text).toContain('"neon"');
  });
});
