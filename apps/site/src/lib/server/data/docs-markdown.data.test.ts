import { describe, expect, it } from "vitest";
import {
  getBlockItems,
  getDocsPageMarkdown,
  getMarkdownBlocks,
  getPageComponent,
  toMarkdown,
} from "@/lib/server/data/docs-markdown.data";
import { getDocsPageSource, listDocsSlugs } from "@/lib/server/data/docs.data";
import {
  COMPONENTS,
  findRegistryComponent,
} from "@/lib/server/data/registry.data";

function pageMarkdown(slug: string): string {
  const source = getDocsPageSource(slug);
  if (!source) throw new Error(`content/docs has no ${slug} page.`);
  return getDocsPageMarkdown(source);
}

describe("toMarkdown", () => {
  it("keeps every line inside a code fence, tags and blank runs included", () => {
    const body = [
      "```tsx preview",
      "<Button>",
      "  Solid",
      "</Button>",
      "",
      "",
      "",
      "<SaveButton />",
      "```",
      "",
      "~~~jsx",
      "<Steps>",
      "~~~",
    ].join("\n");
    expect(toMarkdown(body)).toBe(`${body}\n`);
  });

  it("removes a tag line outside a fence and keeps what the tag wraps", () => {
    const markdown = toMarkdown(
      ["<Steps>", "<Step>", "", "### Run init", "", "</Step>", "</Steps>"].join(
        "\n",
      ),
    );
    expect(markdown).toBe("### Run init\n");
    expect(markdown).not.toMatch(/<\/?Steps?>/);
  });

  it("ends a fence only at a closing fence as long, so a shorter one inside stays code", () => {
    const markdown = toMarkdown(
      ["````md", "```", "<Callout>", "```", "````", "<Callout>"].join("\n"),
    );
    expect(markdown).toBe("````md\n```\n<Callout>\n```\n````\n");
  });

  it("turns a Callout's title into text and cards into a list of links", () => {
    const markdown = toMarkdown(
      [
        '<Callout type="warning" title={`If init lists "Left for you to do"`}>',
        "",
        "Make those changes.",
        "",
        "</Callout>",
        "",
        "<Cards>",
        '  <Card title="Link" href="/docs/base/link">',
        "    A link | styled.",
        "  </Card>",
        '  <Card title="Forms" href="/docs/guides/forms">Build forms.</Card>',
        "</Cards>",
      ].join("\n"),
    );
    expect(markdown).toContain('**If init lists "Left for you to do"**');
    expect(markdown).toContain(
      "- [Link](/docs/base/link): A link | styled.\n- [Forms](/docs/guides/forms): Build forms.",
    );
    expect(markdown).not.toContain("<Card");
  });

  it("renders a block from its tag's attributes and drops a block it doesn't know", () => {
    const markdown = toMarkdown('<PageGrid folder="base" />\n\n<Unknown />', {
      PageGrid: ({ folder }) => `- ${folder}`,
    });
    expect(markdown).toBe("- base\n");
  });
});

describe("a component page's copy", () => {
  const button = pageMarkdown("base/button");
  const dataTable = pageMarkdown("composites/data-table");

  it("keeps the code samples whole", () => {
    expect(button).toContain('<Button tone="primary">Primary</Button>');
    expect(button).toMatch(/^\s*<\/Button>$/m);
  });

  it("keeps both languages of the right-to-left example", () => {
    expect(button).toContain("export default function RightToLeft()");
    // Once each: the copy keeps the whole file, never a second rendering of it.
    expect(button.match(/export function English\(\)/g)).toHaveLength(1);
    expect(dataTable.match(/export function English\(\)/g)).toHaveLength(1);
  });

  it("holds the install commands", () => {
    expect(button).toContain("- npm: `npx adire-ui add button`");
    expect(button).toContain("- pnpm: `pnpm dlx adire-ui add button`");
    expect(button).not.toContain("<Install");
  });

  it("holds the props table, with pipes in a type escaped", () => {
    expect(button).toContain("| Prop | Type | Default | What it's for |");
    const variant = button
      .split("\n")
      .find((line) => line.startsWith("| `variant` |"));
    expect(variant).toContain('`"solid"`');
    expect(variant).toMatch(/\\\|/);
    expect(button).not.toContain("<PropsTable");
  });

  it("holds the slots and exports tables", () => {
    expect(dataTable).toContain("| Slot | Element | What it is |");
    expect(dataTable).toMatch(/^\| `data-table-table` \| /m);
    expect(dataTable).toContain("| Export | Kind | What it's for |");
    expect(dataTable).toMatch(/^\| `DataTable` \| component \| /m);
    expect(dataTable).not.toMatch(/<(SlotsTable|TypesAndExports) /);
  });

  it("lists the related pages as links", () => {
    expect(dataTable).toMatch(
      /^- \[CardGrid\]\(\/docs\/composites\/card-grid\): \S/m,
    );
  });
});

describe("a page's copy without a component", () => {
  it("lists a PageGrid folder's pages with their descriptions", () => {
    const overview = pageMarkdown("components");
    expect(overview).toMatch(/^- \[Button\]\(\/docs\/base\/button\): \S/m);
    expect(overview).not.toContain("<PageGrid");
  });

  it("gives a page with no item blocks no component", () => {
    const overview = getDocsPageSource("components");
    if (!overview) throw new Error("content/docs has no components page.");
    expect(getPageComponent(overview)).toBeNull();
  });
});

describe("an item block in the copy", () => {
  const blocks = getMarkdownBlocks();

  it("renders the item its tag names, whichever page it's on", () => {
    const markdown = toMarkdown(
      '<PropsTable item="theme-mode-toggle" />\n\n<Install item="@adire-ui-firebase/data-table" />',
      blocks,
    );
    expect(markdown).toMatch(/^\| `variant` \| /m);
    expect(markdown).toContain(
      "- npm: `npx adire-ui add @adire-ui-firebase/data-table`",
    );
    expect(markdown).not.toContain("npx adire-ui add data-table`");
  });

  it("fails on an unknown or missing item instead of dropping the block", () => {
    expect(() =>
      toMarkdown('<SlotsTable item="not-an-item" />', blocks),
    ).toThrow(/"not-an-item"/);
    expect(() => toMarkdown("<TypesAndExports />", blocks)).toThrow(
      /needs an item/,
    );
  });

  it("says a table holds every prop when the component takes no element's props", () => {
    const markdown = toMarkdown(
      '<PropsTable item="theme-mode-script" />',
      blocks,
    );
    expect(markdown).toContain("ThemeModeScript takes these props:");
    expect(markdown).not.toContain("also takes every prop");
  });

  it("fills the theme-mode and Firebase pages' blocks", () => {
    const toggle = pageMarkdown("theme-modes/theme-mode-toggle");
    expect(toggle).toContain("- npm: `npx adire-ui add theme-mode-toggle`");
    expect(toggle).toMatch(/^\| `theme-mode-toggle-status` \| /m);
    const table = pageMarkdown("firebase/data-table");
    expect(table).toMatch(/^\| `hasNextPage` \| /m);
    expect(table).toMatch(/^\| `DataTable` \| component \| /m);
  });
});

describe("the item a page documents", () => {
  it("is the first item its blocks name, outside code fences", () => {
    expect(
      getBlockItems(
        '```mdx\n<Install item="fenced" />\n```\n\n<Install item="button" />\n\n<PropsTable item="link" />',
      ),
    ).toEqual(["button", "link"]);
    const page = getDocsPageSource("theme-modes/theme-mode-toggle");
    if (!page) throw new Error("content/docs has no theme-mode-toggle page.");
    expect(getPageComponent(page)?.path).toBe(
      "src/composites/theme-mode-toggle.tsx",
    );
  });
});

describe("every page's item blocks", () => {
  const named = listDocsSlugs().flatMap((slug) => {
    const source = getDocsPageSource(slug);
    return source
      ? getBlockItems(source.body).map((item) => ({ slug, item }))
      : [];
  });

  it("name an item a registry has", () => {
    expect(named.length).toBeGreaterThan(0);
    for (const { slug, item } of named) {
      expect(
        findRegistryComponent(item),
        `${slug} names "${item}"`,
      ).not.toBeNull();
    }
    /* The check would catch a wrong name. */
    expect(findRegistryComponent("not-an-item")).toBeNull();
  });

  it("cover every component the catalogs list", () => {
    const covered = new Set(
      named.map(({ item }) => findRegistryComponent(item)?.item),
    );
    const missing = COMPONENTS.filter((entry) => !covered.has(entry.item));
    expect(missing.map((entry) => entry.item)).toEqual([]);
    expect(covered.has("not-an-item")).toBe(false);
  });
});

describe("a component tag wrapped over several lines", () => {
  it("is read as one tag outside a fence, and left alone inside one", () => {
    const body = [
      "<Callout",
      '  type="note"',
      '  title="Wrapped"',
      ">",
      "Kept text.",
      "</Callout>",
      "",
      "```tsx",
      "<Button",
      '  variant="solid"',
      ">",
      "```",
    ].join("\n");
    const markdown = toMarkdown(body);
    expect(markdown).toContain("**Wrapped**");
    expect(markdown).not.toContain('type="note"');
    expect(markdown).toContain('  variant="solid"');
  });
});
