import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AnchorHTMLAttributes } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Link, LinkProvider } from "@/ui/base/link";

const meta = {
  title: "Base/Navigation/Link",
  component: Link,
  args: { href: "/pricing", children: "Pricing" },
  argTypes: {
    href: {
      control: "text",
      description: "The address to go to, passed to your router's link",
    },
    variant: {
      control: "inline-radio",
      description:
        "How the link looks: none adds no classes, primary and secondary color and underline it",
    },
    as: {
      control: false,
      description: 'Replaces the router link for this one link, such as "a"',
    },
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A plain `<a>` until LinkProvider sets your router's link. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Pricing" });
    await expect(link.tagName).toBe("A");
    await expect(link).toHaveAttribute("href", "/pricing");
  },
};

/**
 * The look for a link in running text: the link color with an underline. The default
 * variant, none, adds no classes, because Button and Card pass their own className and a
 * styled default would underline every Button with an href.
 */
export const Primary: Story = {
  args: { variant: "primary" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Pricing" });
    await expect(link).toHaveClass("underline", "text-link");
  },
};

/** The alternative, for a link that is an action rather than prose. */
export const Secondary: Story = {
  args: { variant: "secondary" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Pricing" });
    await expect(link).toHaveClass("underline", "text-link-secondary");
  },
};

/** The two side by side: the primary link in the primary color, the secondary in the secondary color. */
export const PrimaryAndSecondary: Story = {
  render: (args) => (
    <p className="flex gap-4">
      <Link {...args} variant="primary">
        Pricing
      </Link>
      <Link {...args} variant="secondary">
        Contact the dyers
      </Link>
    </p>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const color = (name: string) =>
      getComputedStyle(canvas.getByRole("link", { name })).color;
    /* Forced colors paints every link in the system's link color, so the variants
       differ only outside it. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    await expect(color("Pricing")).not.toBe(color("Contact the dyers"));
  },
};

/**
 * Stands in for `next/link`: whatever component is given receives href and the
 * rest of the props, whether through LinkProvider or one Link's `as`.
 */
function FakeRouterLink({
  href,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={href} data-router="true" {...props}>
      {children}
    </a>
  );
}

/** One instance's `as` wins over the provider. */
export const WithRouterComponent: Story = {
  args: { as: FakeRouterLink },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Pricing" });
    await expect(link).toHaveAttribute("data-router", "true");
    await expect(link).toHaveAttribute("href", "/pricing");
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * Tab reaches it and it announces as a link, because it is one: an anchor with an
 * href, never a div with a click handler. That is also what gives it Enter, the
 * context menu, and open-in-new-tab for free.
 */
export const KeyboardReaches: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Pricing" })).toHaveFocus();
  },
};

/** Set once in the app's layout, and every Link inside renders through your router. */
export const WithLinkProvider: Story = {
  decorators: [
    (Story) => (
      <LinkProvider component={FakeRouterLink}>
        <Story />
      </LinkProvider>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Pricing" });
    await expect(link).toHaveAttribute("data-router", "true");
    await expect(link).toHaveAttribute("href", "/pricing");
  },
};

/** In right-to-left the text starts at the right edge of its line. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <p style={{ inlineSize: "20rem" }}>
      <Link {...args} variant="primary" />
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const link = within(canvasElement).getByRole("link", { name: "Pricing" });
    const line = link.parentElement!.getBoundingClientRect();
    const text = document.createRange();
    text.selectNodeContents(link);
    await expect(text.getBoundingClientRect().right).toBeCloseTo(line.right, 0);
  },
};
