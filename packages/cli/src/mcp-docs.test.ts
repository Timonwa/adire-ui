import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getDocs, splitSections } from "./mcp-docs.js";

const ROUTER = `# Connect your router

Links go through it.

## Next.js

Pass its Link.

\`\`\`bash
## not a heading
\`\`\`

### In a layout

Use a client file.

## React Router

Wrap it.
`;

const PAGES: Record<string, string> = {
  "/llms.txt": `# Adire UI

- [Introduction](https://example.com/markdown/index.md): What it is.

## Guides

- [Connect your router](https://example.com/markdown/guides/connect-your-router.md): Links through your router.
- [Changelog](https://example.com/changelog/): What changed.
`,
  "/markdown/guides/connect-your-router.md": ROUTER,
  "/markdown/long.md": `# Long\n\nThe start.\n\n## One\n\n${"word ".repeat(4000)}\n\n## Two\n\nShort.\n`,
};

let server: Server;
let website = "";
beforeAll(async () => {
  server = createServer((request, response) => {
    const page = PAGES[request.url ?? ""];
    response.statusCode = page === undefined ? 404 : 200;
    response.end(page);
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  website = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => void server.close());

const read = (args: Record<string, unknown>) =>
  getDocs.run({ cwd: ".", website }, args) as Promise<Record<string, unknown>>;

describe("get_docs", () => {
  it("lists the pages that have a text copy, and narrows them by words", async () => {
    const pages = (await read({})) as unknown as { page: string }[];
    expect(pages.map(({ page }) => page)).toEqual([
      "index",
      "guides/connect-your-router",
    ]);
    await expect(read({ query: "router" })).resolves.toHaveLength(1);
    await expect(
      read({ query: "connect links to my router" }),
    ).resolves.toMatchObject([{ page: "guides/connect-your-router" }]);
    await expect(read({ query: "knitting" })).rejects.toThrow("knitting");
  });

  it("reads a page by its path or its address, whole or one section", async () => {
    for (const page of [
      "guides/connect-your-router",
      "https://www.adire-ui.com/docs/guides/connect-your-router/#nextjs",
    ])
      expect((await read({ page })).text).toBe(ROUTER);
    const { text } = await read({
      page: "guides/connect-your-router",
      section: "next.js",
    });
    expect(text).toContain("Use a client file.");
    expect(text).not.toContain("Wrap it.");
  });

  it("gives a long page as its sections to choose from", async () => {
    const page = await read({ page: "long" });
    expect(page).toMatchObject({
      text: "# Long\n\nThe start.",
      sections: ["One", "Two"],
    });
  });

  it("says what exists when a page or section doesn't", async () => {
    await expect(read({ page: "nope" })).rejects.toThrow("Call get_docs");
    await expect(read({ page: "../secrets" })).rejects.toThrow("no docs page");
    await expect(
      read({ page: "guides/connect-your-router", section: "Remix" }),
    ).rejects.toThrow("React Router");
  });

  it("doesn't take a # in a code block for a heading", () => {
    expect(splitSections(ROUTER).map(({ heading }) => heading)).toEqual([
      "Next.js",
      "In a layout",
      "React Router",
    ]);
  });
});
