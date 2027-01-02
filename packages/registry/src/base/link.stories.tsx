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
        "How the link looks: `plain` takes the look of the text around it, and `underline` colors and underlines it",
    },
    disabled: {
      control: "boolean",
      description:
        "Shows the link but stops it going anywhere, announced as a dimmed link",
    },
    external: {
      control: "boolean",
      description:
        'Opens another site in a new tab, with `rel="noopener noreferrer"`, an arrow, and a note for screen readers',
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
      description: 'Replaces the router link for this one link, such as `"a"`',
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

/** A link to another site: it opens a new tab, says so to screen readers, and ends in an arrow. */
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

/** A link renders through your router, set for the whole app or for one link with `as`, and stays in the same tab. */
export const ActionsFollowYourRouter: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <>
      <LinkProvider component={FakeRouterLink}>
        <Link {...args}>From the provider</Link>
      </LinkProvider>{" "}
      <Link {...args} as={FakeRouterLink}>
        From as
      </Link>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ["From the provider", "From as"]) {
      const link = canvas.getByRole("link", { name });
      await expect(link).toHaveAttribute("data-router", "true");
      await expect(link).toHaveAttribute("href", "/price-list");
      await expect(link).not.toHaveAttribute("target");
    }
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

/**
 * Your `target` and `rel` replace the defaults. The new-tab note goes and the arrow stays.
 * Your `rel` alone leaves the link opening a new tab.
 */
export const ActionsUseYourTargetAndRel: Story = {
  ...ExternalInTheSameTab,
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Link {...args} />
      <Link {...args} target={undefined} rel="noopener">
        Dye archive
      </Link>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: /Pattern archive/ });
    await expect(link).toHaveAttribute("target", "_self");
    await expect(link).toHaveAttribute("rel", "nofollow");
    await expect(link).not.toHaveAccessibleName(/new tab/);
    await expect(link.querySelector('[data-slot="link-icon"]')).not.toBeNull();
    const relAlone = canvas.getByRole("link", { name: /Dye archive/ });
    await expect(relAlone).toHaveAttribute("rel", "noopener");
    await expect(relAlone).toHaveAttribute("target", "_blank");
    await expect(relAlone).toHaveAccessibleName(/new tab/);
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
