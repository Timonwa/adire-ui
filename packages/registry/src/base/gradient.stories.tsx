import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Gradient } from "@/ui/base/gradient";

const meta = {
  title: "Base/Display/Gradient",
  component: Gradient,
  args: {
    type: "linear",
    direction: "to bottom right",
    preset: "primary",
    clipText: false,
  },
  argTypes: {
    type: {
      control: "select",
      options: ["linear", "radial", "conic"],
      description:
        "The gradient's geometry: `linear`, `radial` from the center or `conic` around it",
    },
    direction: {
      control: "select",
      options: [
        "to top",
        "to top right",
        "to right",
        "to bottom right",
        "to bottom",
        "to bottom left",
        "to left",
        "to top left",
      ],
      description:
        "The side or corner a `linear` gradient runs toward; `radial` and `conic` ignore it",
    },
    preset: {
      control: "select",
      options: [
        "primary",
        "primary-bold",
        "secondary",
        "secondary-bold",
        "base",
        "base-bold",
        "primary-secondary",
        "ambient",
      ],
      description:
        "Color stops from your theme's ramps, so changing the theme changes every gradient",
    },
    colors: {
      control: "object",
      description: "Your own color stops, as CSS colors; they replace `preset`",
    },
    clipText: {
      control: "boolean",
      description: "Paints the gradient through the text instead of behind it",
    },
    as: {
      control: "text",
      description: "The element to render, such as `section` or `h2`",
    },
  },
  render: (args) => (
    <Gradient
      {...args}
      style={{ width: "16rem", height: "8rem", borderRadius: "0.75rem" }}
    />
  ),
} satisfies Meta<typeof Gradient>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The default preset as a block backdrop, drawn from theme tokens rather than fixed
 * colors.
 */
export const Default: Story = {};

/** Every token preset. */
export const Presets: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
      {(
        [
          "primary",
          "primary-bold",
          "secondary",
          "secondary-bold",
          "base",
          "base-bold",
          "primary-secondary",
          "ambient",
        ] as const
      ).map((preset) => (
        <figure key={preset} style={{ margin: 0 }}>
          <Gradient
            {...args}
            preset={preset}
            style={{ width: "10rem", height: "6rem", borderRadius: "0.75rem" }}
          />
          <figcaption style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
            {preset}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** All three geometry types. */
export const Types: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem" }}>
      {(["linear", "radial", "conic"] as const).map((type) => (
        <figure key={type} style={{ margin: 0 }}>
          <Gradient
            {...args}
            type={type}
            style={{ width: "10rem", height: "6rem", borderRadius: "0.75rem" }}
          />
          <figcaption style={{ fontSize: "0.75rem", marginTop: "0.25rem" }}>
            {type}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** A gradient heading, painted through its text with `background-clip: text`. */
export const ClippedText: Story = {
  args: { clipText: true, preset: "primary-secondary" },
  render: (args) => (
    <Gradient {...args} as="h2" style={{ fontSize: "2.5rem", fontWeight: 700 }}>
      Ship the whole system
    </Gradient>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Still a real heading — the gradient never costs the semantics. */
    await expect(
      canvas.getByRole("heading", { name: "Ship the whole system" }),
    ).toBeVisible();
  },
};

/** Custom stops from theme tokens, which replace the preset. */
export const CustomColors: Story = {
  args: { colors: ["var(--color-info-400)", "var(--color-success-400)"] },
};

/** As a section backdrop with content inside. */
export const AsSection: Story = {
  render: (args) => (
    <Gradient
      {...args}
      as="section"
      preset="primary-bold"
      /* Bold presets are 600–900 ramp steps in BOTH modes, so the text is the
			   ramp's own 50 — mode-stable, unlike on-accent which flips with theme. */
      style={{
        padding: "2rem",
        borderRadius: "1rem",
        color: "var(--color-primary-50)",
      }}
    >
      {/* Headings own --color-text by default; a colored surface opts its
				   headings into the surface color explicitly. */}
      <h3 style={{ margin: 0, color: "inherit" }}>Workshop season</h3>
      <p style={{ margin: "0.5rem 0 0", opacity: 0.9 }}>
        Backdrops come from tokens too.
      </p>
    </Gradient>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * The gradient is decoration and CSS has no logical gradient keywords, so it stays
 * physical on purpose: in right to left it runs the same way as in left to right.
 */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { direction: "to right" },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Gradient {...args} data-testid="rtl" style={{ height: "4rem" }} />
      <div dir="ltr">
        <Gradient {...args} data-testid="ltr" style={{ height: "4rem" }} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const background = (id: string) =>
      getComputedStyle(canvas.getByTestId(id)).backgroundImage;
    await expect(background("rtl")).toBe(background("ltr"));
    /* Forced colors drops a gradient background; it is decoration, so that's sound. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    await expect(background("rtl")).toContain("to right");
  },
};
