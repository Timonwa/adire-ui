import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { CODE_VARIANTS, Code } from "@/ui/base/code";

const meta = {
  title: "Base/Display/Code",
  component: Code,
  args: { children: "npx adire-ui add tag" },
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

/** Each look: a tinted box, or the monospace font alone. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {CODE_VARIANTS.map((variant) => (
        <p key={variant}>
          A <Code {...args} variant={variant} /> in the {variant} look.
        </p>
      ))}
    </div>
  ),
};

/** `className` styles the code, here with a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-lg border-0 px-3 py-1.5 bg-linear-to-r from-violet-700 to-fuchsia-700 text-white",
  },
};

/** `plain` drops the box: no background and no border, unlike the default. */
export const StatesPlainHasNoBox: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A long token wraps inside a narrow column rather than overflowing it. */
export const LayoutLongCodeWraps: Story = {
  tags: ["behavior", "!autodocs"],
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
