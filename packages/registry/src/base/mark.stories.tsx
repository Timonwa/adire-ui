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

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** It renders a native `<mark>`, so a screen reader that announces highlights can. */
export const IsANativeMark: Story = {
  play: async ({ canvasElement }) => {
    const mark = canvasElement.querySelector('[data-slot="mark"]');
    await expect(mark?.tagName).toBe("MARK");
    await expect(mark).toHaveTextContent("indigo");
  },
};

/** Tones paint different backgrounds, so each reads apart from the others. */
export const TonesPaintApart: Story = {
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

/** In right to left, the line starts at the right, so code at its start sits at the right edge. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: () => (
    <p data-testid="line">
      <Mark>indigo</Mark>
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const line = canvasElement.querySelector('[data-testid="line"]')!;
    const part = canvasElement.querySelector('[data-slot="mark"]')!;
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
