import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ExternalLink } from "@/ui/base/external-link";

const meta = {
  title: "Base/Navigation/ExternalLink",
  component: ExternalLink,
  args: {
    href: "https://example.com",
    children: "Visit the docs",
    hideIcon: false,
    announceNewTab: true,
  },
  argTypes: {
    href: {
      control: "text",
      description: "The address on another site, opened in a new tab",
    },
    children: {
      control: "text",
      description: "The link text, which is its accessible name",
    },
    hideIcon: {
      control: "boolean",
      description:
        "Removes the arrow after the text that marks the link as external",
    },
    announceNewTab: {
      control: "boolean",
      description:
        'Adds "(opens in new tab)" for screen readers; turn it off only when the text already says so',
    },
    variant: {
      control: "inline-radio",
      options: ["none", "primary", "secondary"],
      description:
        "How the link looks, the same steps Link takes; primary by default",
    },
  },
} satisfies Meta<typeof ExternalLink>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Offsite by default: a new tab, a hardened rel, a trailing arrow, and "opens in new tab"
 * said out loud in the accessible name.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* The accessible name includes the new-tab note; the visible text doesn't. */
    const link = canvas.getByRole("link", {
      name: "Visit the docs (opens in new tab)",
    });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  },
};

/**
 * Without the arrow, for a row where every link is external and repeating it turns the
 * marker into noise. The accessible name still says where the link goes.
 */
export const WithoutIcon: Story = {
  args: { hideIcon: true },
};

/** Inside a sentence, at the text size around it; the underline thickens on hover. */
export const Inline: Story = {
  render: (args) => (
    <p>
      The full changelog lives on{" "}
      <ExternalLink {...args}>the releases page</ExternalLink> alongside
      migration notes for every version.
    </p>
  ),
};

/** The alternative ranking, the same one Link offers. */
export const Secondary: Story = {
  args: { variant: "secondary" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("link", { name: "Visit the docs (opens in new tab)" }),
    ).toHaveClass("underline", "text-link-secondary");
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A real anchor, so Tab reaches it and Enter follows it. */
export const KeyboardReaches: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getAllByRole("link")[0]).toHaveFocus();
  },
};

/**
 * In right-to-left the arrow trails at the left of the text and flips to point up and
 * left, outward in the reading direction, as platform icon sets mirror it.
 */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const link = within(canvasElement).getByRole("link");
    const icon = link.querySelector('[data-slot="external-link-icon"]')!;
    const text = document.createRange();
    text.selectNodeContents(link.firstChild!);
    await expect(icon.getBoundingClientRect().right).toBeLessThanOrEqual(
      text.getBoundingClientRect().left,
    );
    await expect(getComputedStyle(icon).scale).toMatch(/^-1\b/);
  },
};
