import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Banner } from "@/ui/composites/banner";
import { Link } from "@/ui/base/link";
import { ELEVATION_STEPS } from "@/ui/composites/card";
import {
  PASSIVE_VARIANTS,
  RADIUS_STEPS,
  SIZES,
  TONES,
} from "@/lib/utils/scales";

const SparkIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
  </svg>
);

const meta = {
  title: "Composites/Display/Banner",
  component: Banner,
  args: {
    children: "Workshops are now running in Abuja, every other Saturday.",
    open: true,
    label: "Announcement",
    variant: "soft",
    tone: "primary",
    size: "md",
    radius: "none",
    elevation: "none",
  },
  argTypes: {
    children: { control: "text", description: "The message" },
    open: {
      control: "boolean",
      description: "Whether the bar renders at all; false renders nothing",
    },
    href: {
      control: "text",
      description:
        "Makes the whole bar one link, with no action or close button",
    },
    linkAs: {
      control: false,
      description:
        'Replaces the router\'s link for this bar, such as "a" for a plain anchor',
    },
    defaultOpen: {
      control: "boolean",
      description: "Whether the bar renders at first, when `open` isn't passed",
    },
    dismissible: {
      control: "boolean",
      description:
        "Shows a close button; on by default when `onOpenChange` is passed",
    },
    label: {
      control: "text",
      description:
        "The accessible name of the aside; a bar with href is named by its text",
    },
    icon: {
      control: false,
      description: "An icon before the message, hidden from screen readers",
    },
    action: {
      control: false,
      description: "One link or button after the message",
    },
    closeLabel: {
      control: "text",
      description: "The close button's accessible name",
    },
    variant: {
      control: "select",
      options: [...PASSIVE_VARIANTS],
      description:
        "How strongly the bar is painted: a fill, a tint or a border",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color family",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The padding, text and icon size together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners; none meets the edges of the screen",
    },
    elevation: {
      control: "select",
      options: [...ELEVATION_STEPS],
      description: "The shadow, for a bar set inside the page",
    },
  },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Square and full-bleed, so it sits flush above a header. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Complementary to the page, and named, so it can be skipped or found. */
    const region = canvas.getByRole("complementary", { name: "Announcement" });
    await expect(region).toHaveTextContent("Workshops are now running");
  },
};

/**
 * An icon to catch the eye and one link out: the shape most product announcements
 * take.
 */
export const WithIconAndAction: Story = {
  args: {
    icon: <SparkIcon />,
    action: (
      <Link href="/workshops" className="font-semibold underline">
        See dates
      </Link>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "See dates" })).toBeVisible();
  },
};

/** An offsite announcement uses an external Link, which warns about the new tab. */
export const WithExternalAction: Story = {
  args: {
    tone: "info",
    children: "Read how the indigo is made.",
    action: (
      <Link external variant="primary" href="https://example.com">
        Full story
      </Link>
    ),
  },
};

/** A close button, for an announcement the reader should be able to be rid of. */
export const Dismissible: Story = {
  args: { onOpenChange: fn(), icon: <SparkIcon /> },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Close announcement" }),
    );
    await expect(args.onOpenChange).toHaveBeenCalledOnce();
  },
};

/** `open` is the whole state: false renders nothing at all, not a hidden node. */
export const Closed: Story = {
  args: { open: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("complementary")).toBeNull();
  },
};

/** What the app owns: whether it comes back. Here it does not, for this session. */
export const DismissingHidesIt: Story = {
  args: { icon: <SparkIcon /> },
  render: function Render(args) {
    const [open, setOpen] = useState(true);
    return (
      <Banner
        {...args}
        /* A bar that closes never links, so the story's args can't make it one. */
        href={undefined}
        linkAs={undefined}
        open={open}
        onOpenChange={setOpen}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Close announcement" }),
    );
    await expect(canvas.queryByRole("complementary")).toBeNull();
  },
};

/**
 * The tone says what kind of news it is. Keep brand tones for announcements and
 * semantic ones for incidents.
 */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid" }}>
      {TONES.map((tone) => (
        <Banner {...args} key={tone} tone={tone} label={`${tone} announcement`}>
          {`${tone} announcement`}
        </Banner>
      ))}
    </div>
  ),
};

/** Solid shouts, soft sits in the page, outline barely interrupts. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid" }}>
      {PASSIVE_VARIANTS.map((variant) => (
        <Banner
          {...args}
          key={variant}
          variant={variant}
          label={`${variant} announcement`}
        >
          {`${variant} announcement`}
        </Banner>
      ))}
    </div>
  ),
};

/** The bar's height and text. Bigger steps take real space from the page below. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid" }}>
      {SIZES.map((size) => (
        <Banner {...args} key={size} size={size} label={`${size} announcement`}>
          {`Size ${size}`}
        </Banner>
      ))}
    </div>
  ),
};

/** Rounding, for a bar inset in a page rather than run full-bleed across the top. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", padding: "1rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <Banner
          {...args}
          key={radius}
          radius={radius}
          label={`${radius} announcement`}
        >
          {`Radius ${radius}`}
        </Banner>
      ))}
    </div>
  ),
};

/** Lifts the bar off the page, for one inset in content rather than flush at the top. */
export const Elevations: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", padding: "1rem" }}>
      {ELEVATION_STEPS.map((elevation) => (
        <Banner
          {...args}
          key={elevation}
          elevation={elevation}
          radius="lg"
          label={`elevation ${elevation}`}
        >
          {`Elevation ${elevation}`}
        </Banner>
      ))}
    </div>
  ),
};

/** Where it belongs: first in the flow, above the hero, pushing content down. */
export const AbovePageContent: Story = {
  args: { icon: <SparkIcon /> },
  render: (args) => (
    <div>
      <Banner {...args} />
      <header
        style={{
          padding: "1rem",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <strong>Adire</strong>
        <nav>Workshops · Shop · About</nav>
      </header>
      <section style={{ padding: "2rem 1rem" }}>
        <h1 style={{ margin: 0 }}>Cloth, dyed by hand</h1>
        <p>The hero sits below the notice, never under it.</p>
      </section>
    </div>
  ),
};

/**
 * The whole bar as one link. `action` and `onOpenChange` are compile errors here: a control
 * inside an anchor is invalid HTML, and pressing it would follow the link too. A bar
 * that links and can be closed puts its link in `action`.
 */
export const ClickableBar: Story = {
  args: {
    href: "/launch",
    icon: <SparkIcon />,
    children: "Adire UI 1.0 is out: read the notes",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Named by what it shows, so a speech-input user can say the words they see. */
    const link = canvas.getByRole("link", {
      name: "Adire UI 1.0 is out: read the notes",
    });
    await expect(link).toHaveAttribute("href", "/launch");
    /* One stop for the strip, and no control nested inside it. */
    await expect(canvas.queryAllByRole("button")).toHaveLength(0);
  },
};

/** A bar that closes itself, with no state of your own: `dismissible` shows the close button. */
export const ClosesItself: Story = {
  args: { open: undefined, dismissible: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** The dismiss control is a real button, so the banner can be cleared by keyboard. */
export const KeyboardDismisses: Story = {
  args: { onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const dismiss = canvas.getByRole("button", { name: /Close/ });
    dismiss.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onOpenChange).toHaveBeenCalled();
  },
};

/**
 * Closing the bar takes its close button with it, so focus moves on to the first
 * control after the bar rather than falling to the top of the page.
 */
export const ClosingKeepsFocusNearby: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(true);
    return (
      <div>
        <Banner
          {...args}
          /* A bar that closes never links, so the story's args can't make it one. */
          href={undefined}
          linkAs={undefined}
          open={open}
          onOpenChange={setOpen}
        />
        <nav aria-label="Main" style={{ padding: "1rem" }}>
          <Link href="/workshops">Workshops</Link>
        </nav>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Close announcement" }).focus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByRole("complementary")).toBeNull();
    await waitFor(() =>
      expect(canvas.getByRole("link", { name: "Workshops" })).toHaveFocus(),
    );
  },
};

/** An uncontrolled bar hides itself when closed, and reports the close if asked. */
export const UncontrolledBarHidesItself: Story = {
  args: { open: undefined, dismissible: true, onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("complementary")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Close announcement" }),
    );
    await expect(canvas.queryByRole("complementary")).toBeNull();
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};

/** The message is a `<div>`, so it can hold a list or other block content without breaking the HTML. */
export const MessageHoldsBlockContent: Story = {
  args: {
    children: (
      <ul role="list">
        <li>Workshops every other Saturday</li>
      </ul>
    ),
  },
  play: async ({ canvasElement }) => {
    const content = canvasElement.querySelector('[data-slot="banner-content"]');
    await expect(content?.tagName).toBe("DIV");
    await expect(within(canvasElement).getByRole("list")).toBeVisible();
  },
};

/** In right to left the close button sits at the bar's left edge, after the words. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { onOpenChange: fn() },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("complementary").getBoundingClientRect();
    const words = canvas
      .getByText("Workshops are now running in Abuja, every other Saturday.")
      .getBoundingClientRect();
    const close = canvas
      .getByRole("button", { name: "Close announcement" })
      .getBoundingClientRect();
    await expect(close.right).toBeLessThanOrEqual(words.left);
    await expect(close.left - bar.left).toBeLessThan(bar.width / 4);
  },
};
