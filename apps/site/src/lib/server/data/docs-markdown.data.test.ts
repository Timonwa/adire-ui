import { describe, expect, it } from "vitest";
import {
  getDocsPageMarkdown,
  toMarkdown,
} from "@/lib/server/data/docs-markdown.data";
import { getDocsPageSource } from "@/lib/server/data/docs.data";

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
  const dataTable = pageMarkdown("components/data-table");

  it("keeps the code samples whole", () => {
    expect(button).toContain('<Button variant="solid">Solid</Button>');
    expect(button).toMatch(/^\s*<\/Button>$/m);
  });

  it("holds the install commands", () => {
    expect(button).toContain("- npm: `npx adire add button`");
    expect(button).toContain("- pnpm: `pnpm dlx adire add button`");
    expect(button).not.toContain("<Install />");
  });

  it("holds the props table, with pipes in a type escaped", () => {
    expect(button).toContain("| Prop | Type | Default | What it's for |");
    const variant = button
      .split("\n")
      .find((line) => line.startsWith("| `variant` |"));
    expect(variant).toContain('`"solid"`');
    expect(variant).toMatch(/\\\|/);
    expect(button).not.toContain("<PropsTable />");
  });

  it("holds the slots and exports tables", () => {
    expect(dataTable).toContain("| Slot | Element | What it is |");
    expect(dataTable).toMatch(/^\| `data-table-frame` \| /m);
    expect(dataTable).toContain("| Export | Kind | What it's for |");
    expect(dataTable).toMatch(/^\| `DataTable` \| component \| /m);
    expect(dataTable).not.toMatch(/<(SlotsTable|TypesAndExports) \/>/);
  });

  it("lists the related pages as links", () => {
    expect(dataTable).toMatch(
      /^- \[DataGrid\]\(\/docs\/components\/data-grid\): \S/m,
    );
  });
});

describe("a page's copy without a component", () => {
  it("lists a PageGrid folder's pages with their descriptions", () => {
    const catalog = pageMarkdown("catalog");
    expect(catalog).toMatch(/^- \[Button\]\(\/docs\/base\/button\): \S/m);
    expect(catalog).not.toContain("<PageGrid");
  });

  it("leaves component blocks out of a page that documents no component", () => {
    const markdown = toMarkdown("<Install />\n\nText.");
    expect(markdown).toBe("Text.\n");
  });
});
