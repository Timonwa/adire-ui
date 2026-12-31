import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AnchorHTMLAttributes } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Link, LinkProvider } from "@/ui/base/link";
import { LINK_VARIANTS } from "@/lib/utils/scales";

const meta = {
  title: "Base/Navigation/Link",
  component: Link,
  args: { href: "/price-list", children: "Price list" },
  argTypes: {
    href: {
      control: "text",
      description: "The address to go to, passed to your router's link",
    },
    variant: {
      control: "inline-radio",
      options: [...LINK_VARIANTS],
      description:
        "How the link looks: plain takes the look of the text around it, underline colors and underlines it",
    },
    disabled: {
      control: "boolean",
      description:
        "Shows the link but stops it going anywhere, announced as a dimmed link",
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
    target: {
      control: "select",
      options: ["_self", "_blank", "_parent", "_top"],
      description:
        "Where the link opens; an external link uses `_blank` until you set it",
    },
    rel: {
      control: "text",
      description:
        "The link's relationship to the page; an external link uses `noopener noreferrer` until you set it",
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

/** A plain `<a>` until LinkProvider sets your router's link. */
export const Default: Story = {};

/**
 * Each look in a sentence. `plain`, the default, takes the look of the text around it;
 * `underline` adds your theme's link color and an underline, so it isn't told apart by
 * color alone.
 */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {LINK_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <p>
            Market days are on the{" "}
            <Link {...args} variant={variant}>
              events page
            </Link>
            .
          </p>
        </div>
      ))}
    </div>
  ),
};

/** A link to another site: it opens a new tab, says so to screen readers and ends in an arrow. */
export const External: Story = {
  args: {
    href: "https://example.com/patterns",
    children: "Pattern archive",
    external: true,
    variant: "underline",
  },
};

/**
 * Your own `target` and `rel` replace the defaults. A link kept in the same tab drops the
 * new-tab note, since it would no longer be true, and keeps the arrow.
 */
export const ExternalInTheSameTab: Story = {
  args: { ...External.args, target: "_self", rel: "nofollow" },
};

/**
 * Your own `rel` replaces the default. `noopener` alone lets the other site see where the
 * reader came from; the link still opens in a new tab and says so.
 */
export const ExternalWithReferrer: Story = {
  args: { ...External.args, rel: "noopener" },
};

/**
 * Without the arrow, for a row where every link is external and repeating it turns the
 * mark into noise. The accessible name still says it opens a new tab.
 */
export const ExternalWithoutIcon: Story = {
  args: { ...External.args, externalIcon: null },
};

/** The new-tab note in the reader's language, through `newTabLabel`. */
export const WithYourOwnNewTabNote: Story = {
  args: { ...External.args, newTabLabel: "(يفتح في علامة تبويب جديدة)" },
};

/** `as` renders one link through your router, in place of the one LinkProvider sets. */
export const WithRouterComponent: Story = {
  args: { as: FakeRouterLink },
};

/** The link to the page you're on, marked with `aria-current="page"`, reads as where you are. */
export const CurrentPage: Story = {
  render: (args) => (
    <nav aria-label="Markets" style={{ display: "flex", gap: "1.5rem" }}>
      <Link {...args} variant="underline" href="/markets/abeokuta">
        Abeokuta
      </Link>
      <Link
        {...args}
        variant="underline"
        href="/markets/lagos"
        aria-current="page"
      >
        Lagos
      </Link>
    </nav>
  ),
};

/** A link to a page that isn't ready: shown, dimmed, and going nowhere. */
export const Disabled: Story = {
  args: { disabled: true, variant: "underline", children: "Night market" },
};

/** `className` styles the link, here with a thick underline. */
export const CustomClasses: Story = {
  args: {
    className:
      "font-semibold underline decoration-fuchsia-500 decoration-4 underline-offset-8",
  },
};

/** Your `newTabLabel` takes the place of the English note in the link's name. */
export const NamesTheNewTabInYourOwnWords: Story = {
  ...WithYourOwnNewTabNote,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("link", {
        name: "Pattern archive (يفتح في علامة تبويب جديدة)",
      }),
    ).toBeVisible();
  },
};

/** Set once in the app's layout, and every Link inside renders through your router. */
export const ActionsFollowYourRouter: Story = {
  tags: ["behavior", "!autodocs"],
  decorators: [
    (Story) => (
      <LinkProvider component={FakeRouterLink}>
        <Story />
      </LinkProvider>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Price list" });
    await expect(link).toHaveAttribute("data-router", "true");
    await expect(link).toHaveAttribute("href", "/price-list");
  },
};

/** A link inside the app is a plain anchor to its address, with no `target` and no arrow. */
export const ActionsStayInTheSameTab: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Price list" });
    await expect(link.tagName).toBe("A");
    await expect(link).toHaveAttribute("href", "/price-list");
    /* Internal: same tab, no arrow. */
    await expect(link).not.toHaveAttribute("target");
    await expect(link.querySelector('[data-slot="link-icon"]')).toBeNull();
  },
};

/** An external link opens a new tab with a safe `rel`, says so in its name and shows the arrow. */
export const ActionsOpenAnotherSiteInANewTab: Story = {
  ...External,
  tags: ["behavior", "!autodocs"],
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

/** Your `target` and `rel` replace the defaults. The new-tab note goes and the arrow stays. */
export const ActionsUseYourTargetAndRel: Story = {
  ...ExternalInTheSameTab,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link");
    await expect(link).toHaveAttribute("target", "_self");
    await expect(link).toHaveAttribute("rel", "nofollow");
    await expect(link).not.toHaveAccessibleName(/new tab/);
    await expect(link.querySelector('[data-slot="link-icon"]')).not.toBeNull();
  },
};

/** Your `rel` replaces the default, while the link still opens a new tab and says so. */
export const ActionsUseYourRelAlone: Story = {
  ...ExternalWithReferrer,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link");
    await expect(link).toHaveAttribute("rel", "noopener");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAccessibleName(/new tab/);
  },
};

/** The link renders through the component passed to `as`, which receives its address. */
export const ActionsUseARouterForOneLink: Story = {
  ...WithRouterComponent,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Price list" });
    await expect(link).toHaveAttribute("data-router", "true");
    await expect(link).toHaveAttribute("href", "/price-list");
  },
};

/**
 * Tab reaches it and it announces as a link, because it is one: an anchor with an
 * href, never a div with a click handler. That is also what gives it Enter, the
 * context menu, and open-in-new-tab for free.
 */
export const KeyboardReachesTheLink: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(
      canvas.getByRole("link", { name: "Price list" }),
    ).toHaveFocus();
  },
};

/**
 * A disabled link has the link role and `aria-disabled`, keeps no address and ignores a
 * click, so it neither navigates nor runs a handler.
 */
export const StatesDisabledGoesNowhere: Story = {
  tags: ["behavior", "!autodocs"],
  args: { disabled: true, children: "Night market", onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Night market" });
    await expect(link).toHaveAttribute("aria-disabled", "true");
    await expect(link).not.toHaveAttribute("href");
    await expect(link.tagName).toBe("SPAN");
    await userEvent.click(link);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

/**
 * The current page's link is set apart by weight as well as color, so it isn't marked by
 * color alone, while its neighbor keeps the link look.
 */
export const StatesCurrentPageStandsApart: Story = {
  tags: ["behavior", "!autodocs"],
  render: CurrentPage.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const current = canvas.getByRole("link", { name: "Lagos" });
    const other = canvas.getByRole("link", { name: "Abeokuta" });
    await expect(Number(getComputedStyle(current).fontWeight)).toBeGreaterThan(
      Number(getComputedStyle(other).fontWeight),
    );
    await expect(getComputedStyle(other).textDecorationLine).toContain(
      "underline",
    );
    await expect(getComputedStyle(current).textDecorationLine).not.toContain(
      "underline",
    );
  },
};

/** The plain link has no underline and takes the color of the text around it. The underline look has a line and, outside forced colors, a color of its own. */
export const LayoutUnderlineStandsApart: Story = {
  ...Variants,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const links = within(canvasElement).getAllByRole("link");
    const plain = links[LINK_VARIANTS.indexOf("plain")]!;
    const underline = links[LINK_VARIANTS.indexOf("underline")]!;
    await expect(getComputedStyle(plain).textDecorationLine).toBe("none");
    await expect(getComputedStyle(underline).textDecorationLine).toBe(
      "underline",
    );
    /* Forced colors paints every link in the system's link color. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    const text = getComputedStyle(plain.parentElement!).color;
    await expect(getComputedStyle(plain).color).toBe(text);
    await expect(getComputedStyle(underline).color).not.toBe(text);
  },
};

/** With `externalIcon` set to `null` there's no arrow, and the name still says the link opens a new tab. */
export const LayoutLeavesOutTheArrow: Story = {
  ...ExternalWithoutIcon,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", {
      name: "Pattern archive (opens in new tab)",
    });
    await expect(link.querySelector('[data-slot="link-icon"]')).toBeNull();
  },
};

/**
 * In right-to-left the text starts at the right edge of its line, and an external link's
 * arrow trails at the left of its text, flipped to point outward.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: (args) => (
    <>
      <p style={{ inlineSize: "20rem" }}>
        <Link {...args} variant="underline" />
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
    const link = canvas.getByRole("link", { name: "Price list" });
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
