import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Page, Section } from "./foundation-shared";

const meta = {
  title: "Foundations/Prose",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Markdown or CMS output inside `class="prose"`, every element in its themed shape. */
export const Article: Story = {
  render: () => (
    <Page>
      <Section
        title="Prose"
        description='For HTML you don&apos;t write element by element. Add class="prose" to the wrapper; Tailwind CSS emits the rules only where a page uses it.'
      >
        <article className="prose">
          <h2>Indigo Wax, a palette in twelve dips</h2>
          <p>
            Each swatch is a dip in the pot: the lightest after one, the deepest
            after twelve. Read the <a href="#notes">dyer's notes</a> before
            mixing, and press <kbd>⌘</kbd> <kbd>K</kbd> to search.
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
          <ol>
            <li>Dip</li>
            <li>Oxidise</li>
            <li>Repeat</li>
          </ol>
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
          <table>
            <thead>
              <tr>
                <th>Dip</th>
                <th>Shade</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1</td>
                <td>Sky</td>
              </tr>
              <tr>
                <td>12</td>
                <td>Midnight</td>
              </tr>
            </tbody>
          </table>
          <div className="not-prose">
            <ul>
              <li>An embedded component keeps its own look</li>
            </ul>
          </div>
          <hr />
          <p id="notes">Dyer's notes follow.</p>
        </article>
      </Section>
    </Page>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const article = canvasElement.querySelector("article.prose") as HTMLElement;
    const style = (element: Element) => getComputedStyle(element);
    /* The reset strips list markers; prose puts them back. */
    await expect(
      style(article.querySelector("ul") as Element).listStyleType,
    ).toBe("disc");
    await expect(
      style(article.querySelector("ol") as Element).listStyleType,
    ).toBe("decimal");
    /* Inside not-prose, an embedded component keeps its own look. */
    await expect(
      style(article.querySelector(".not-prose ul") as Element).listStyleType,
    ).toBe("none");
    /* The first block sits flush; the stack rhythm starts with the second. */
    await expect(style(article.firstElementChild as Element).marginTop).toBe(
      "0px",
    );
    /* Links take the theme's link color, the same as Link's primary variant. Forced
       colors paints every link in the system's link color instead. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    const link = canvas.getByRole("link", { name: "dyer's notes" });
    const probe = document.createElement("span");
    probe.style.color = "var(--color-link)";
    article.append(probe);
    await expect(style(link).color).toBe(style(probe).color);
    probe.remove();
  },
};
