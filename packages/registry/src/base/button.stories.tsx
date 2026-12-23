import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button, INTERACTIVE_VARIANTS } from "@/ui/base/button";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/Button",
  component: Button,
  args: {
    children: "Button",
    variant: "solid",
    tone: "primary",
    size: "md",
    radius: "md",
    loading: false,
    fullWidth: false,
    onClick: fn(),
  },
  argTypes: {
    variant: {
      control: "select",
      options: [...INTERACTIVE_VARIANTS],
      description: "How the button is painted",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Which color family it speaks",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Height and padding preset",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Corner rounding",
    },
    loading: {
      control: "boolean",
      description: "Shows a spinner and blocks interaction",
    },
    fullWidth: {
      control: "boolean",
      description: "Stretches to the container width",
    },
    href: {
      control: "text",
      description: "Renders an anchor instead of a button",
    },
    linkAs: {
      control: false,
      description:
        "Overrides the router component for this one link — see Base/Link",
    },
    children: { control: "text" },
  },
} satisfies Meta<typeof Button>;

/* Plain inline SVGs rather than an icon dependency: the rule under test is how
   the button sizes and places a glyph, not which library drew it. */
const PlusIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const ChevronIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export default meta;
type Story = StoryObj<typeof meta>;

/** The house default: a solid primary button at md. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Button" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/** The full variant × tone matrix — every combination the API can express. */
export const VariantsAndTones: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {INTERACTIVE_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}
        >
          {TONES.map((tone) => (
            <Button {...args} key={tone} variant={variant} tone={tone}>
              {`${variant} ${tone}`}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

/**
 * Height, padding and text together. A button and a field at the same step line up in
 * one row, which is what makes forms sit straight.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <Button {...args} key={size} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

/**
 * `start` and `end` take the icon, and the size decides how big it is — as
 * icon-button does. A caller passing its own width is what put a 16px glyph in
 * a button whose label was 20px.
 */
export const StartAndEndIcons: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      <Button {...args} start={<PlusIcon />}>
        New event
      </Button>
      <Button {...args} variant="outline" tone="neutral" end={<ChevronIcon />}>
        Continue
      </Button>
    </div>
  ),
};

/** The glyph grows with the label, rather than holding one hard-coded size. */
export const IconSizesWithTheButton: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <Button {...args} key={size} size={size} start={<PlusIcon />}>
          {size}
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A missing glyph measures NaN, which fails the comparison below. */
    const glyphOf = (name: string) =>
      canvas
        .getByRole("button", { name })
        .querySelector("svg")
        ?.getBoundingClientRect().width ?? Number.NaN;
    await expect(glyphOf("xs")).toBeLessThan(glyphOf("3xl"));
  },
};

/**
 * Loading puts the spinner where the start icon was, so the button keeps its
 * width and the label does not jump when a click starts work.
 */
export const LoadingReplacesTheStartIcon: Story = {
  args: { loading: true, start: <PlusIcon />, children: "Saving" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* One glyph, not two: the spinner stands in for the icon. */
    await expect(
      canvas.getByRole("button").querySelectorAll("svg"),
    ).toHaveLength(1);
  },
};

/** Every corner the radius axis can take. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {RADIUS_STEPS.map((radius) => (
        <Button {...args} key={radius} radius={radius}>
          {radius}
        </Button>
      ))}
    </div>
  ),
};

/** Announced as busy and inert to clicks while it works, without dropping focus. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");
    /* Stays focusable and announced while loading — a disabled button would
		   drop focus to <body> and silence aria-busy — but activation is inert. */
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

/**
 * Unavailable and skipped by Tab, while staying in the accessibility tree so it is
 * still reported.
 */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
};

/**
 * With href it renders an anchor, which brings Enter, the context menu and
 * open-in-new-tab with it.
 */
export const AsLink: Story = {
  args: { href: "https://example.com", children: "Visit site" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Visit site" });
    await expect(link).toHaveAttribute("href", "https://example.com");
  },
};

/** Stretches to the container — a form's primary action, or a narrow column on a phone. */
export const FullWidth: Story = {
  args: { fullWidth: true },
  parameters: { layout: "padded" },
};

/** Beside a text field it shares the field's corners, so a search box and its button read as one row. */
export const BesideAField: Story = {
  /* Unset, so the story checks the default rather than the meta's own `md`. */
  args: { children: "Search", radius: undefined },
  render: (args) => (
    <div className="flex items-center gap-2">
      <input type="search" aria-label="Search the dye works" />
      <Button {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const radius = (element: HTMLElement) =>
      getComputedStyle(element).borderTopLeftRadius;
    const field = canvas.getByRole("searchbox");
    await expect(radius(field)).not.toBe("0px");
    await expect(radius(canvas.getByRole("button"))).toBe(radius(field));
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * Operable from the keyboard alone, by the platform's own rules: a button takes
 * focus in document order and fires on both Enter and Space.
 */
export const KeyboardActivates: Story = {
  args: { onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const button = canvas.getByRole("button");
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

const buttonRef = createRef<HTMLButtonElement>();

/** A ref reaches the button element. */
export const RefReachesTheButton: Story = {
  render: (args) => <Button ref={buttonRef}>{args.children}</Button>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(buttonRef.current).toBe(canvas.getByRole("button"));
  },
};

/** In right to left the start icon sits right of the label and the end icon left of it. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <Button {...args} start={<PlusIcon />} end={<ChevronIcon />}>
      New pattern
    </Button>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const button = within(canvasElement).getByRole("button", {
      name: "New pattern",
    });
    const [start, end] = [...button.querySelectorAll("svg")].map((icon) =>
      icon.getBoundingClientRect(),
    );
    const label = document.createRange();
    label.selectNodeContents(
      [...button.childNodes].find((node) => node.nodeType === Node.TEXT_NODE)!,
    );
    const text = label.getBoundingClientRect();
    await expect(start!.left).toBeGreaterThanOrEqual(text.right);
    await expect(end!.right).toBeLessThanOrEqual(text.left);
  },
};
