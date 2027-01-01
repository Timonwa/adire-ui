import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Link } from "@/ui/base/link";
import { SkipLink } from "@/ui/base/skip-link";

const meta = {
  title: "Base/Navigation/SkipLink",
  component: SkipLink,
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
        <Link href="#dyers">Dyers</Link> <Link href="#cloths">Cloths</Link>
      </nav>
      <main id="main" tabIndex={-1} style={{ marginTop: "1rem" }}>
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
export const WithYourOwnText: Story = {
  args: { children: "Skip to the price list" },
};

/** `className` styles the link, here with a gradient pill. Press Tab to see it. */
export const CustomClasses: Story = {
  args: {
    className:
      "focus:rounded-full focus:px-6 focus:bg-linear-to-r focus:from-violet-700 focus:to-fuchsia-700 focus:text-white",
  },
};

/**
 * It points at the main content and comes before the navigation in the Tab order.
 * Following it navigates the page, which would end the test run, so Enter moving focus to
 * `<main>` is checked by hand in a browser.
 */
export const KeyboardReachesItBeforeTheMenu: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Hidden at first, it's the first Tab stop and shows while it has focus. */
export const FocusShowsTheLink: Story = {
  tags: ["behavior", "!autodocs"],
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

/** In right to left, the focused link shows at the top right, where the page starts. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
