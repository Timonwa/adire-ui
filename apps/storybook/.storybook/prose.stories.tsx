import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, within } from "storybook/test";
import { Alert } from "@/ui/composites/alert";
import { Button } from "@/ui/base/button";
import { Page, Section } from "./foundation-shared";

const meta = {
  title: "Foundations/Prose",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/* A picture that needs no file or network: three bands of indigo. */
const CLOTH = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240"><path fill="#a5b4fc" d="M0 0h640v80H0z"/><path fill="#6366f1" d="M0 80h640v80H0z"/><path fill="#312e81" d="M0 160h640v80H0z"/></svg>',
)}`;

function ProsePage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Page>
      <Section title={title} description={description}>
        <article className="prose">{children}</article>
      </Section>
    </Page>
  );
}

const proseIn = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("article.prose") as HTMLElement;
const styleOf = (parent: Element, selector: string) =>
  getComputedStyle(parent.querySelector(selector) as Element);

/** Markdown or CMS output inside `class="prose"`, as a reader meets it: a whole article. */
export const Article: Story = {
  render: () => (
    <ProsePage
      title="Prose"
      description='For HTML you don&apos;t write element by element. Add class="prose" to the wrapper; Tailwind CSS emits the rules only where a page uses it.'
    >
      <h2>Indigo Wax, a palette in twelve dips</h2>
      <p>
        Each swatch is a dip in the pot: the lightest after one, the deepest
        after twelve. Read the <a href="#notes">dyer's notes</a> before mixing,
        and press <kbd>⌘</kbd> <kbd>K</kbd> to search.
      </p>
      <ul>
        <li>Resist with starch before the first dip</li>
        <li>
          Rinse between dips
          <ul>
            <li>Cold water only</li>
          </ul>
        </li>
      </ul>
      <figure>
        <img src={CLOTH} alt="Three bands of cloth, from pale to deep indigo" />
        <figcaption>The same cloth after one, six and twelve dips.</figcaption>
      </figure>
      <blockquote>
        <p>The cloth remembers every hand that folded it.</p>
      </blockquote>
      <h3>Mixing the pot</h3>
      <p>
        Keep it at <code>pH 11</code>, and <mark>stir clockwise</mark>.
      </p>
      <pre>
        <code>{"pot.add({ indigo: 30, lime: 20 });"}</code>
      </pre>
      <hr />
      <p id="notes">Dyer's notes follow.</p>
    </ProsePage>
  ),
};

/** Every heading level, with more room above each one than below it. */
export const Headings: Story = {
  render: () => (
    <ProsePage
      title="Headings"
      description="A heading sits closer to the text it introduces than to the text before it."
    >
      {/* The page's own title is its h1 and its section an h2, so an article starts at h3 here. */}
      <h3>Folding the cloth</h3>
      <p>Fold it in four, then in four again.</p>
      <h4>The square fold</h4>
      <p>Press each fold flat with the side of your hand.</p>
      <h5>Tying it</h5>
      <p>Tie the corners with raffia, tight enough to keep the dye out.</p>
      <h6>Untying it</h6>
      <p>Wait until the cloth is dry.</p>
    </ProsePage>
  ),
};

/** Everything that sits inside a line of text. */
export const InlineText: Story = {
  render: () => (
    <ProsePage
      title="Inline text"
      description="Emphasis, edits, code, keys and the rest of what sits inside a sentence."
    >
      <p>
        <strong>Strong</strong> marks what matters, <em>emphasis</em> changes
        how a sentence is read, and <small>small</small> holds the fine print.
      </p>
      <p>
        The price was <del>$40</del> <ins>$35</ins>, and it's{" "}
        <s>no longer sold by the yard</s>.
      </p>
      <p>
        <mark>Highlighted text</mark> stands out, and an{" "}
        <abbr title="Bath temperature">BT</abbr> explains itself on hover.
      </p>
      <p>
        Type <code>mix --strong</code>, press <kbd>Enter</kbd> and it answers{" "}
        <samp>Ready to dip</samp>. Here <var>t</var> is the time in minutes.
      </p>
      <p>
        Lime is Ca(OH)<sub>2</sub>, a cloth is 2 m<sup>2</sup>, and the market
        opens at <time dateTime="18:00">6 pm</time>.
      </p>
      <p>
        <q>Fold twice, dip once</q>, says <cite>The Dyer's Notebook</cite>.
        <br />A line break starts a new line in the same paragraph.
      </p>
    </ProsePage>
  ),
};

/** Bulleted, numbered, nested, task and description lists. */
export const Lists: Story = {
  render: () => (
    <ProsePage
      title="Lists"
      description="The reset takes markers off every list; Prose puts them back."
    >
      <ul>
        <li>Raffia, for tying</li>
        <li>
          Starch, for painting
          <ul>
            <li>Cassava</li>
            <li>Rice</li>
          </ul>
        </li>
      </ul>
      <ol>
        <li>Wet the cloth.</li>
        <li>
          <p>Dip it for five minutes.</p>
          <p>Keep it under the surface, so no part of it dries early.</p>
        </li>
        <li>Hang it in the shade.</li>
      </ol>
      <ul>
        <li>
          <input type="checkbox" checked disabled aria-label="Cloth washed" />
          Wash the cloth
        </li>
        <li>
          <input type="checkbox" disabled aria-label="Pot mixed" />
          Mix the pot
        </li>
      </ul>
      <dl>
        <dt>Eleko</dt>
        <dd>A pattern painted on with starch.</dd>
        <dt>Oniko</dt>
        <dd>A pattern tied in with raffia.</dd>
      </dl>
    </ProsePage>
  ),
};

/** Quotes, code blocks and a section that opens. */
export const Blocks: Story = {
  render: () => (
    <ProsePage
      title="Quotes, code and details"
      description="Blocks set apart from the text around them."
    >
      <blockquote>
        <p>The cloth remembers every hand that folded it.</p>
        <p>So wash yours first.</p>
      </blockquote>
      {/* Focusable, because a long line scrolls and a keyboard has to reach it. */}
      <pre tabIndex={0} role="region" aria-label="Mixing code">
        <code>
          {
            'const pot = mix({ indigo: 30, lime: 20 });\n\nfor (const cloth of basket) {\n  pot.dip(cloth, { minutes: 5, times: 12, dryBetweenDips: true, hangIn: "shade" });\n}'
          }
        </code>
      </pre>
      <details open>
        <summary>What if the dye washes out?</summary>
        <p>The cloth was dipped once too few. Dip it again and let it dry.</p>
      </details>
    </ProsePage>
  ),
};

/** A picture and a table, each with its caption. */
export const FiguresAndTables: Story = {
  render: () => (
    <ProsePage
      title="Figures and tables"
      description="A picture never runs wider than the text, and captions share one look."
    >
      <figure>
        <img src={CLOTH} alt="Three bands of cloth, from pale to deep indigo" />
        <figcaption>The same cloth after one, six and twelve dips.</figcaption>
      </figure>
      <table>
        <caption>Prices at the night market</caption>
        <thead>
          <tr>
            <th scope="col">Cloth</th>
            <th scope="col">Dips</th>
            <th scope="col">Price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Sky</td>
            <td>1</td>
            <td>$20</td>
          </tr>
          <tr>
            <td>Midnight</td>
            <td>12</td>
            <td>$45</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2}>
              Both
            </th>
            <td>$65</td>
          </tr>
        </tfoot>
      </table>
    </ProsePage>
  ),
};

/** Components inside an article: `not-prose` around them keeps their own look. */
export const WithComponents: Story = {
  render: () => (
    <ProsePage
      title="Components in an article"
      description='Wrap a component in class="not-prose", so Prose leaves what is inside it alone.'
    >
      <p>Read this before you open the pot.</p>
      <div className="not-prose">
        <Alert tone="warning" title="Wear gloves">
          <ul>
            <li>Lime burns bare skin.</li>
          </ul>
        </Alert>
      </div>
      <p>Then pick the cloth you want to start with.</p>
      <div className="not-prose">
        <Button href="#cloths">See the cloths</Button>
      </div>
    </ProsePage>
  ),
};

/** The first block sits flush with the top, and a link takes the theme's link color. */
export const LayoutLinksTakeTheThemesColor: Story = {
  ...Article,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const article = proseIn(canvasElement);
    /* The first block sits flush; the stack rhythm starts with the second. */
    await expect(
      getComputedStyle(article.firstElementChild as Element).marginTop,
    ).toBe("0px");
    /* Links take the theme's link color, the same as Link's primary variant. Forced
       colors paints every link in the system's link color instead. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    const link = canvas.getByRole("link", { name: "dyer's notes" });
    const probe = document.createElement("span");
    probe.style.color = "var(--color-link)";
    article.append(probe);
    await expect(getComputedStyle(link).color).toBe(
      getComputedStyle(probe).color,
    );
    probe.remove();
  },
};

/** A heading has more room above it than below it. */
export const LayoutHeadingsSitNearTheirText: Story = {
  ...Headings,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const article = proseIn(canvasElement);
    const above = Number.parseFloat(styleOf(article, "h4").marginTop);
    const below = Number.parseFloat(styleOf(article, "h4 + p").marginTop);
    await expect(above).toBeGreaterThan(below);
  },
};

/** Lists keep their markers, a task's checkbox takes the bullet's place, and a second paragraph in an item is spaced. */
export const LayoutListsKeepTheirSpacing: Story = {
  ...Lists,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const article = proseIn(canvasElement);
    await expect(styleOf(article, "ul").listStyleType).toBe("disc");
    await expect(styleOf(article, "ol").listStyleType).toBe("decimal");
    /* A task's checkbox takes the bullet's place. */
    await expect(styleOf(article, "li:has(> input)").listStyleType).toBe(
      "none",
    );
    /* A second paragraph in an item is spaced, and a description sits in from its term. */
    await expect(
      Number.parseFloat(styleOf(article, "li p + p").marginTop),
    ).toBeGreaterThan(0);
    await expect(
      Number.parseFloat(styleOf(article, "dd").paddingInlineStart),
    ).toBeGreaterThan(0);
  },
};

/** A quotation's paragraphs are spaced, and a long line of code scrolls inside its block. */
export const LayoutBlocksKeepTheirLook: Story = {
  ...Blocks,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const article = proseIn(canvasElement);
    await expect(
      Number.parseFloat(styleOf(article, "blockquote p + p").marginTop),
    ).toBeGreaterThan(0);
    await expect(styleOf(article, "pre").overflowX).toBe("auto");
  },
};

/** A picture never runs wider than the article, a table's caption sits under it, and its footer row has one line color. */
export const LayoutFiguresAndTablesFit: Story = {
  ...FiguresAndTables,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const article = proseIn(canvasElement);
    const image = article.querySelector("img") as HTMLElement;
    await expect(image.offsetWidth).toBeLessThanOrEqual(article.offsetWidth);
    await expect(styleOf(article, "caption").captionSide).toBe("bottom");
    /* A footer row is underlined in one color, its heading cell included. */
    await expect(styleOf(article, "tfoot th").borderBottomColor).toBe(
      styleOf(article, "tfoot td").borderBottomColor,
    );
  },
};

/** A component in `not-prose` keeps its own look and is still spaced like any other block. */
export const LayoutComponentsKeepTheirOwnLook: Story = {
  ...WithComponents,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const article = proseIn(canvasElement);
    await expect(styleOf(article, ".not-prose ul").listStyleType).toBe("none");
    /* The component is still spaced like any other block. */
    await expect(
      Number.parseFloat(styleOf(article, ".not-prose").marginTop),
    ).toBeGreaterThan(0);
    await expect(styleOf(article, ".not-prose a").textDecorationLine).toBe(
      "none",
    );
  },
};
