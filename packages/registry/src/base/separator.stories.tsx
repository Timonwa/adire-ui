import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  SEPARATOR_LABEL_PLACEMENTS,
  SEPARATOR_ORIENTATIONS,
  SEPARATOR_THICKNESSES,
  SEPARATOR_VARIANTS,
  Separator,
} from "@/ui/base/separator";

const meta = {
  title: "Base/Display/Separator",
  component: Separator,
  args: {
    orientation: "horizontal",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: [...SEPARATOR_VARIANTS],
      description: "How the line is drawn: solid, dashed or dotted",
    },
    thickness: {
      control: "inline-radio",
      options: [...SEPARATOR_THICKNESSES],
      description: "How heavy the line is: 1px, 2px or 4px",
    },
    labelPlacement: {
      control: "inline-radio",
      options: [...SEPARATOR_LABEL_PLACEMENTS],
      description: "Where the label sits along the line",
    },
    inset: {
      control: "boolean",
      description: "Pulls the line in from both ends",
    },
    orientation: {
      control: "select",
      options: [...SEPARATOR_ORIENTATIONS],
      description:
        "Whether the line runs across, between stacked content, or down, between items in a row",
    },
    semantic: {
      control: "boolean",
      description:
        "Announces the line as a separator, for a break that means something; without it the line is hidden from screen readers",
    },
    label: {
      control: "text",
      description:
        'Text centered on the line, such as "or", which also names the separator',
    },
  },
  render: (args) => (
    <div style={{ width: "18rem" }}>
      <p>Sign in with your email and password.</p>
      <Separator {...args} className="my-4" />
      <p>Or continue with a provider.</p>
    </div>
  ),
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A plain rule between two blocks of content. */
export const Default: Story = {};

/**
 * A rule with words in it, such as the "OR" between two ways of signing in. The text is
 * real content, so it stays readable to assistive tech.
 */
export const Labeled: Story = {
  args: { label: "OR" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* getByText ignores aria-hidden, so assert the ROLE: a labeled divider
		   carries visible text and must not be hidden from assistive tech. */
    await expect(canvas.getByRole("separator", { name: "OR" })).toBeVisible();
  },
};

/** A vertical rule, dividing items in a row such as toolbar groups. */
export const Vertical: Story = {
  render: (args) => (
    <div
      style={{
        display: "flex",
        gap: "0.75rem",
        alignItems: "center",
        height: "2rem",
      }}
    >
      <span>Cut</span>
      <Separator {...args} orientation="vertical" />
      <span>Copy</span>
      <Separator {...args} orientation="vertical" />
      <span>Paste</span>
    </div>
  ),
};

/** A rule that marks real structure: `semantic` exposes the separator role. */
export const AnnouncedAsSeparator: Story = {
  args: { semantic: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("separator")).toBeVisible();
  },
};

/** Every line style and thickness, one under another. */
export const StylesAndThicknesses: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem", width: "20rem" }}>
      {SEPARATOR_VARIANTS.map((variant) =>
        SEPARATOR_THICKNESSES.map((thickness) => (
          <Separator
            {...args}
            key={`${variant}-${thickness}`}
            variant={variant}
            thickness={thickness}
          />
        )),
      )}
    </div>
  ),
};

/** The label at the start, the center and the end of the line. */
export const LabelPlacements: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem", width: "20rem" }}>
      {SEPARATOR_LABEL_PLACEMENTS.map((placement) => (
        <Separator
          {...args}
          key={placement}
          label={`Dye works, ${placement}`}
          labelPlacement={placement}
        />
      ))}
    </div>
  ),
};

/** Pulled in from both ends, as between items in a padded list. */
export const Inset: Story = {
  args: { inset: true },
  render: (args) => (
    <div style={{ width: "20rem", border: "1px solid var(--color-border)" }}>
      <p style={{ padding: "0.5rem 1rem" }}>Indigo</p>
      <Separator {...args} />
      <p style={{ padding: "0.5rem 1rem" }}>Kola nut brown</p>
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A decorative rule, the default, is hidden from assistive tech. */
export const Decorative: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("separator")).not.toBeInTheDocument();
  },
};

/**
 * A separator's content is presentational, so a label with markup in it would be lost;
 * the divider takes its name from the label on screen instead.
 */
export const RichLabelNamesIt: Story = {
  args: {
    label: (
      <>
        <strong>Or</strong> pay at the market
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("separator", { name: "Or pay at the market" }),
    ).toBeVisible();
  },
};

/**
 * Forced colors drops background colors, and the line is one, so it takes the system
 * text color there instead of vanishing into the page.
 */
export const LineShowsInForcedColors: Story = {
  args: { semantic: true },
  play: async ({ canvasElement }) => {
    const line = within(canvasElement).getByRole("separator");
    await expect(line.getBoundingClientRect().height).toBeGreaterThan(0);
    if (!window.matchMedia("(forced-colors: active)").matches) return;
    /* A probe painted Canvas gives the page color the line must differ from. */
    const probe = document.createElement("div");
    probe.style.backgroundColor = "Canvas";
    canvasElement.append(probe);
    const page = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await expect(getComputedStyle(line).backgroundColor).not.toBe(page);
  },
};

/** `thickness` and `variant` reach the drawn line as its border width and style. */
export const LineFollowsTheProps: Story = {
  args: { variant: "dashed", thickness: "thick" },
  render: (args) => (
    <div style={{ width: "20rem" }}>
      <Separator {...args} data-testid="line" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const line = within(canvasElement).getByTestId("line");
    const style = getComputedStyle(line);
    await expect(style.borderTopStyle).toBe("dashed");
    await expect(style.borderTopWidth).toBe("4px");
  },
};

/** In right to left the text around the rule starts at the right, and the rule spans the width. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { label: "OR" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const paragraph = within(canvasElement).getByText(
      "Sign in with your email and password.",
    );
    const range = document.createRange();
    range.selectNodeContents(paragraph);
    const words = range.getBoundingClientRect();
    const box = paragraph.getBoundingClientRect();
    await expect(Math.abs(words.right - box.right)).toBeLessThan(1);
    await expect(words.left).toBeGreaterThan(box.left);
  },
};
