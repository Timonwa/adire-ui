import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { MARK_TONES, Mark } from "@/ui/base/mark";

const meta = {
  title: "Base/Display/Mark",
  component: Mark,
  args: { children: "indigo", tone: "primary" },
  argTypes: {
    children: { control: "text", description: "The highlighted text" },
    tone: {
      control: "inline-radio",
      options: [...MARK_TONES],
      description: "The highlight's color",
    },
  },
} satisfies Meta<typeof Mark>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The words that matched a search, highlighted in a result. */
export const Default: Story = {
  render: (args) => (
    <p>
      Adire cloth dyed in <Mark {...args} /> with a cassava starch pattern.
    </p>
  ),
};

/** Each tone. Status tones are left out, since a highlight isn't a status. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      {MARK_TONES.map((tone) => (
        <p key={tone}>
          Dyed in <Mark {...args} tone={tone} /> at the night market.
        </p>
      ))}
    </div>
  ),
};

/** It renders a native `<mark>`, so a screen reader that announces highlights can. */
export const IsANativeMark: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const mark = canvasElement.querySelector('[data-slot="mark"]');
    await expect(mark?.tagName).toBe("MARK");
    await expect(mark).toHaveTextContent("indigo");
  },
};

/** Tones paint different backgrounds, so each reads apart from the others. */
export const TonesPaintApart: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <p>
      <Mark tone="primary">indigo</Mark> <Mark tone="neutral">kola</Mark>
    </p>
  ),
  play: async ({ canvasElement }) => {
    const [primary, neutral] = Array.from(
      canvasElement.querySelectorAll('[data-slot="mark"]'),
    );
    /* Forced colors paints every highlight in the system's Mark color by design. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    await expect(getComputedStyle(primary!).backgroundColor).not.toBe(
      getComputedStyle(neutral!).backgroundColor,
    );
  },
};
