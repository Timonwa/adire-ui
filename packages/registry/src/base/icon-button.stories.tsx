import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  Button,
  ButtonToneContext,
  INTERACTIVE_VARIANTS,
} from "@/ui/base/button";
import { ICON_BUTTON_EDGES, IconButton } from "@/ui/base/icon-button";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

/* Story-local icon — the component is icon-library-agnostic. */
function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

const meta = {
  title: "Base/Forms/IconButton",
  component: IconButton,
  args: {
    label: "Close",
    children: <CloseIcon />,
    onClick: fn(),
  },
  argTypes: {
    pressed: {
      control: "boolean",
      description: "Makes the button a toggle that stays pressed",
    },
    label: {
      control: "text",
      description:
        "The button's accessible name, set as aria-label. Required, because the icon gives a screen reader nothing to read",
    },
    variant: {
      control: "select",
      options: [...INTERACTIVE_VARIANTS],
      description:
        "How much the button stands out, the same steps Button takes",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color family, such as neutral or danger",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The square's side and the icon's size together",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners; full makes a round button",
    },
    edge: {
      control: "inline-radio",
      options: [...ICON_BUTTON_EDGES],
      description:
        "Pulls the button out by the space around its icon on one side, to line the icon up with nearby text",
    },
    loading: {
      control: "boolean",
      description:
        "Shows a spinner in place of the icon and ignores clicks, keeping the button focusable",
    },
    href: {
      control: "text",
      description: "Renders a link to this address instead of a button",
    },
    linkAs: {
      control: false,
      description: 'Replaces the router link for this one button, such as "a"',
    },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * An icon-only control. The label prop is the accessible name and is required, since
 * there are no words to read.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    /* The label IS the accessible name. */
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/** Each look in one tone, loudest first. */
export const Variants: Story = {
  args: { tone: "primary" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {INTERACTIVE_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{variant}</p>
          <IconButton {...args} variant={variant} />
        </div>
      ))}
    </div>
  ),
};

/** Each tone. The color says what the action does. */
export const Tones: Story = {
  args: { variant: "soft" },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {TONES.map((tone) => (
        <div
          key={tone}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{tone}</p>
          <IconButton {...args} tone={tone} />
        </div>
      ))}
    </div>
  ),
};

/** Square at every step, and matched to Button's heights so the two sit in one row. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{size}</p>
          <IconButton {...args} size={size} />
        </div>
      ))}
    </div>
  ),
};

/** The corners. `full` makes the round button that toolbars and dialogs use. */
export const Radii: Story = {
  args: { variant: "soft", tone: "primary" },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {RADIUS_STEPS.map((radius) => (
        <div
          key={radius}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{radius}</p>
          <IconButton {...args} radius={radius} />
        </div>
      ))}
    </div>
  ),
};

/**
 * `edge="end"` at the end of a heading row: the close icon's edge lines up with the end of
 * the text below, rather than sitting in from it.
 */
export const Edge: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.25rem", maxWidth: "20rem" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <strong>Pattern notes</strong>
        <IconButton {...args} edge="end" />
      </div>
      <p style={{ margin: 0 }}>Fold the cloth into squares and tie each one.</p>
    </div>
  ),
};

/**
 * The icon gives way to a spinner while the action runs, and the button stops
 * responding to clicks.
 */
export const Loading: Story = {
  args: {
    loading: true,
    variant: "soft",
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Close" });
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

/**
 * Unavailable and skipped by Tab, while staying in the accessibility tree. Distinct
 * from loading, which keeps focus so the busy state can be announced.
 */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Close" })).toBeDisabled();
  },
};

/** A toggle in a toolbar: `pressed` keeps it pressed, with a bar under the icon. */
export const Pressed: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem" }}>
      <IconButton
        size={args.size}
        radius={args.radius}
        label="Show the grid"
        pressed
      >
        {args.children}
      </IconButton>
      <IconButton
        size={args.size}
        radius={args.radius}
        label="Show the rulers"
        pressed={false}
      >
        {args.children}
      </IconButton>
    </div>
  ),
};

/**
 * With href it renders an anchor, so an icon-only control can still be opened in a new
 * tab.
 */
export const AsLink: Story = {
  args: { href: "https://example.com", label: "Open settings" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("link", { name: "Open settings" }),
    ).toHaveAttribute("href", "https://example.com");
  },
};

/**
 * Inside a container that sets `ButtonToneContext`, such as Alert, an IconButton takes the
 * container's tone, as Button does, and its own `tone` still wins.
 */
export const TakesTheContainerTone: Story = {
  render: (args) => (
    <ButtonToneContext value="danger">
      <IconButton {...args} tone={undefined} label="Close the warning" />
      <IconButton {...args} label="Close as neutral" tone="neutral" />
    </ButtonToneContext>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fromContainer = canvas.getByRole("button", {
      name: "Close the warning",
    });
    const own = canvas.getByRole("button", { name: "Close as neutral" });
    await expect(fromContainer.className).toContain("text-danger-text");
    await expect(own.className).not.toContain("text-danger-text");
  },
};

/** `className` styles the button, here with a round gradient button. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-full border-0 bg-linear-to-br from-violet-700 to-fuchsia-700 text-white",
  },
};

/** An icon-only control is still a button: focusable, and fired by Enter and Space. */
export const KeyboardPresses: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onClick: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalled();
  },
};

/** `pressed` sets `aria-pressed` and shows the bar, which a button that isn't pressed hides. */
export const StatesPressedShowsABar: Story = {
  tags: ["behavior", "!autodocs"],
  render: Pressed.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole("button", { name: "Show the grid" });
    const rulers = canvas.getByRole("button", { name: "Show the rulers" });
    await expect(grid).toHaveAttribute("aria-pressed", "true");
    await expect(rulers).toHaveAttribute("aria-pressed", "false");
    await expect(getComputedStyle(grid, "::after").opacity).toBe("1");
    await expect(getComputedStyle(rulers, "::after").opacity).toBe("0");
  },
};

/** It's as tall as Button at every size, so the two line up in a row. */
export const LayoutMatchesButtonHeights: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
        >
          <Button size={size}>Save changes</Button>
          <IconButton
            {...args}
            size={size}
            label="Delete"
            variant="soft"
            tone="danger"
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const heights = (name: string) =>
      canvas
        .getAllByRole("button", { name })
        .map((button) => Math.round(button.getBoundingClientRect().height));
    await expect(heights("Delete")).toEqual(heights("Save changes"));
    /* Each step is taller than the first, so equal heights aren't one height throughout. */
    await expect(heights("Delete").at(-1)).toBeGreaterThan(
      heights("Delete")[0]!,
    );
  },
};

/** In right to left `edge` pulls the button out on the other side: the end is the left, the start the right. The icon isn't flipped, since only the caller knows if it points. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: (args) => (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <IconButton {...args} label="Go back" edge="start" />
      <IconButton {...args} label="Close" edge="end" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvasElement
      .querySelector("button")!
      .parentElement!.getBoundingClientRect();
    const start = canvas.getByRole("button", { name: "Go back" });
    const end = canvas.getByRole("button", { name: "Close" });
    await expect(start.getBoundingClientRect().right).toBeGreaterThan(
      row.right,
    );
    await expect(end.getBoundingClientRect().left).toBeLessThan(row.left);
    await expect(getComputedStyle(end.querySelector("svg")!).scale).toBe(
      "none",
    );
  },
};
