import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { CODE_VARIANTS, Code } from "@/ui/base/code";

const meta = {
  title: "Base/Display/Code",
  component: Code,
  args: { children: "npx adire-ui add tag", variant: "soft" },
  argTypes: {
    children: { control: "text", description: "The code to show" },
    variant: {
      control: "inline-radio",
      options: [...CODE_VARIANTS],
      description:
        "Whether the code sits in a tinted box or shows in the monospace font alone",
    },
  },
} satisfies Meta<typeof Code>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Code inside a line of text, in a tinted box. */
export const Default: Story = {
  render: (args) => (
    <p>
      Run <Code {...args} /> to add the tag to your app.
    </p>
  ),
};

/** Each variant: the tinted box, and the monospace font alone. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {CODE_VARIANTS.map((variant) => (
        <p key={variant}>
          The{" "}
          <Code {...args} variant={variant}>
            tone
          </Code>{" "}
          prop sets the color.
        </p>
      ))}
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A long token wraps inside a narrow column rather than overflowing it. */
export const LongCodeWraps: Story = {
  args: {
    children: "adire-ui-registry@0.1.0/packages/registry/r/swatch-picker.json",
  },
  render: (args) => (
    <p style={{ width: "12rem" }} data-testid="column">
      Fetched from <Code {...args} />.
    </p>
  ),
  play: async ({ canvasElement }) => {
    const column = canvasElement.querySelector('[data-testid="column"]')!;
    await expect(column.scrollWidth).toBeLessThanOrEqual(column.clientWidth);
  },
};

/** `plain` drops the box: no background and no border, unlike the default. */
export const PlainHasNoBox: Story = {
  render: () => (
    <p>
      <Code>soft</Code> <Code variant="plain">plain</Code>
    </p>
  ),
  play: async ({ canvasElement }) => {
    const [soft, plain] = Array.from(
      canvasElement.querySelectorAll('[data-slot="code"]'),
    );
    await expect(getComputedStyle(plain!).borderTopWidth).toBe("0px");
    await expect(getComputedStyle(soft!).borderTopWidth).not.toBe("0px");
  },
};

/** In right to left, the line starts at the right, so code at its start sits at the right edge. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: () => (
    <p data-testid="line">
      <Code>tone</Code>
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const line = canvasElement.querySelector('[data-testid="line"]')!;
    const part = canvasElement.querySelector('[data-slot="code"]')!;
    /* Within a pixel of the line's right edge, and far from its left. */
    await expect(
      Math.abs(
        line.getBoundingClientRect().right - part.getBoundingClientRect().right,
      ),
    ).toBeLessThan(1);
    await expect(part.getBoundingClientRect().left).toBeGreaterThan(
      line.getBoundingClientRect().left + 10,
    );
  },
};
