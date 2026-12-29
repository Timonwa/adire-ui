import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AnchorHTMLAttributes } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Link, LinkProvider } from "@/ui/base/link";
import { LINK_VARIANTS } from "@/lib/utils/scales";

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
      options: [...LINK_VARIANTS],
      description:
        "How the link looks: none adds no classes, primary and secondary color and underline it",
    },
    external: {
      control: "boolean",
      description:
        "Opens another site in a new tab, with a hardened `rel`, an arrow and a note for screen readers",
    },
    newTabLabel: {
      control: "text",
      description:
        'The note screen readers hear after an external link; `""` only when the text already says it',
    },
    externalIcon: {
      control: false,
      description: "The mark after an external link's text, or `null` for none",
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
    /* Internal: same tab, no arrow. */
    await expect(link).not.toHaveAttribute("target");
    await expect(link.querySelector('[data-slot="link-icon"]')).toBeNull();
  },
};

/**
 * A link to another site: a new tab, a hardened `rel`, a trailing arrow, and "opens in new
 * tab" in the accessible name.
 */
export const External: Story = {
  args: {
    href: "https://example.com/patterns",
    children: "Pattern archive",
    external: true,
    variant: "primary",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* The accessible name includes the new-tab note; the visible text doesn't. */
    const link = canvas.getByRole("link", {
      name: "Pattern archive (opens in new tab)",
    });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link.querySelector('[data-slot="link-icon"]')).not.toBeNull();
  },
};

/**
 * Without the arrow, for a row where every link is external and repeating it turns the
 * mark into noise. The accessible name still says it opens a new tab.
 */
export const ExternalWithoutIcon: Story = {
  args: { ...External.args, externalIcon: null },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", {
      name: "Pattern archive (opens in new tab)",
    });
    await expect(link.querySelector('[data-slot="link-icon"]')).toBeNull();
  },
};

/** The new-tab note in the reader's language, through `newTabLabel`. */
export const TranslatedNewTabNote: Story = {
  args: { ...External.args, newTabLabel: "(يفتح في علامة تبويب جديدة)" },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("link", {
        name: "Pattern archive (يفتح في علامة تبويب جديدة)",
      }),
    ).toBeVisible();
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

/**
 * In right-to-left the text starts at the right edge of its line, and an external link's
 * arrow trails at the left of its text, flipped to point outward.
 */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <>
      <p style={{ inlineSize: "20rem" }}>
        <Link {...args} variant="primary" />
      </p>
      {/* Its own line: two English runs in one paragraph join into one left-to-right run. */}
      <p>
        <Link href="https://example.com/patterns" external>
          Pattern archive
        </Link>
      </p>
    </>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Pricing" });
    const line = link.parentElement!.getBoundingClientRect();
    const text = document.createRange();
    text.selectNodeContents(link);
    await expect(text.getBoundingClientRect().right).toBeCloseTo(line.right, 0);
    const external = canvas.getByRole("link", { name: /Pattern archive/ });
    const icon = external.querySelector('[data-slot="link-icon"] svg')!;
    const words = document.createRange();
    words.selectNodeContents(external.firstChild!);
    await expect(icon.getBoundingClientRect().right).toBeLessThanOrEqual(
      words.getBoundingClientRect().left,
    );
    await expect(getComputedStyle(icon).scale).toMatch(/^-1\b/);
  },
};
