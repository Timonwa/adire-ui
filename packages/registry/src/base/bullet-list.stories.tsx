import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { BulletList, BulletListItem } from "@/ui/base/bullet-list";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Display/BulletList",
  component: BulletList,
  args: {
    tone: "primary",
    size: "md",
  },
  argTypes: {
    tone: {
      control: "select",
      options: [...TONES],
      description:
        "The dots' color for the whole list; a `BulletListItem` can set its own",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The text size, the dot size and the space between items together",
    },
  },
  render: (args) => (
    <BulletList {...args}>
      <BulletListItem>Twelve swatches in every palette</BulletListItem>
      <BulletListItem>Every theme, every component, forever</BulletListItem>
      <BulletListItem>Contrast checked for every pairing</BulletListItem>
    </BulletList>
  ),
} satisfies Meta<typeof BulletList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A real list, so a screen reader counts the items for the reader. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Real list semantics — a screen reader announces "list, 3 items". */
    await expect(canvas.getByRole("list")).toBeVisible();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
};

/** Every tone the dot can take. */
export const Tones: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "1.5rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))",
      }}
    >
      {TONES.map((tone) => (
        <BulletList {...args} key={tone} tone={tone}>
          <BulletListItem>First {tone} point</BulletListItem>
          <BulletListItem>Second {tone} point</BulletListItem>
        </BulletList>
      ))}
    </div>
  ),
};

/** A tone on each item, for a list of pros and cons in one component. */
export const MixedTones: Story = {
  render: (args) => (
    <BulletList {...args}>
      <BulletListItem tone="success">Ships with every dye bath</BulletListItem>
      <BulletListItem tone="success">Dark mode included</BulletListItem>
      <BulletListItem tone="danger">Requires Tailwind CSS v4</BulletListItem>
      <BulletListItem tone="warning">
        Storybook optional but recommended
      </BulletListItem>
    </BulletList>
  ),
};

/**
 * Text, dot and rhythm scale together, and the dot stays pinned to the first line when
 * a point wraps.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <BulletList {...args} key={size} size={size}>
          <BulletListItem>Size {size} — first line</BulletListItem>
          <BulletListItem>
            Size {size} — a longer line that wraps to prove the dot stays pinned
            to the first line of text instead of centering against the whole
            paragraph
          </BulletListItem>
        </BulletList>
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

/**
 * The markers are drawn, not written: the list's own semantics already tell a
 * screen reader there are items and how many, so a read-aloud bullet before every
 * line would be noise.
 */
export const MarkersAreNotAnnounced: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [first] = canvas.getAllByRole("listitem");
    await expect(first?.querySelector('[aria-hidden="true"]')).not.toBeNull();
    /* The item reads as its text, with nothing standing in for the marker. */
    await expect(first).toHaveAccessibleName("");
  },
};

/**
 * The markers are background colors, which forced colors drops, so they take the
 * system text color there and the list still looks like a list.
 */
export const MarkersShowInForcedColors: Story = {
  play: async ({ canvasElement }) => {
    const marker = canvasElement.querySelector(
      '[data-slot="bullet-list-item-indicator"]',
    )!;
    await expect(marker.getBoundingClientRect().width).toBeGreaterThan(0);
    if (!window.matchMedia("(forced-colors: active)").matches) return;
    /* A probe painted Canvas gives the page color the marker must differ from. */
    const probe = document.createElement("span");
    probe.style.backgroundColor = "Canvas";
    canvasElement.append(probe);
    const page = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await expect(getComputedStyle(marker).backgroundColor).not.toBe(page);
  },
};

/** In right to left each marker sits at the right of its line, before the words. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const [first] = within(canvasElement).getAllByRole("listitem");
    const marker = first!
      .querySelector('[data-slot="bullet-list-item-indicator"]')!
      .getBoundingClientRect();
    const words = first!.lastElementChild!.getBoundingClientRect();
    await expect(marker.left).toBeGreaterThanOrEqual(words.right);
  },
};
