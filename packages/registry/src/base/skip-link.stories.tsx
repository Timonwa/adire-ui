import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SkipLink } from "@/ui/base/skip-link";

const meta = {
  title: "Base/Navigation/SkipLink",
  component: SkipLink,
  args: { href: "#price-list" },
  argTypes: {
    href: {
      control: "text",
      description:
        "The `id` of the element to skip to, with its `#`, usually your `<main>`",
    },
    children: {
      control: "text",
      description:
        "The link's text, such as a translation of `Skip to main content`",
    },
  },
  render: (args) => (
    <>
      <SkipLink {...args} />
      <nav aria-label="Market">
        <a href="#dyers">Dyers</a> <a href="#cloths">Cloths</a>
      </nav>
      <main id="price-list" tabIndex={-1} style={{ marginTop: "1rem" }}>
        Price list
      </main>
    </>
  ),
} satisfies Meta<typeof SkipLink>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hidden until it has keyboard focus. Press Tab to see it. */
export const Default: Story = {};

/** Your own words for the link, such as a translation. */
export const OwnText: Story = {
  args: { children: "Skip to the price list" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Hidden at first, it's the first Tab stop and shows while it has focus. */
export const ShowsOnFocus: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", {
      name: "Skip to main content",
    });
    await expect(link.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(link.getBoundingClientRect().width).toBeGreaterThan(1);
    /* Moving on hides it again. */
    await userEvent.tab();
    await expect(link.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};

/**
 * It points at the main content and comes before the navigation in the Tab order.
 * Following it navigates the page, which would end the test run, so Enter moving focus to
 * `<main>` is checked by hand in a browser.
 */
export const PointsAtTheMainContent: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Skip to main content" });
    const main = canvas.getByRole("main");
    await expect(link.getAttribute("href")).toBe(`#${main.id}`);
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(canvas.getByRole("link", { name: "Dyers" })).not.toHaveFocus();
  },
};

/** In right to left, the focused link shows at the top right, where the page starts. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    await userEvent.tab();
    const link = within(canvasElement).getByRole("link", {
      name: "Skip to main content",
    });
    await expect(link.getBoundingClientRect().right).toBeGreaterThan(
      window.innerWidth / 2,
    );
  },
};
