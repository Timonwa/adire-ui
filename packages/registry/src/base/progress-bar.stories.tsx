import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { ProgressBar } from "@/ui/base/progress-bar";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/ProgressBar",
  component: ProgressBar,
  args: {
    value: 62,
    label: "Uploading photos",
    showValue: false,
    tone: "primary",
    size: "md",
    radius: "full",
  },
  argTypes: {
    value: {
      control: { type: "range", min: 0, max: 100 },
      description: "0-max; unset = indeterminate",
    },
    max: { control: "number" },
    label: {
      control: "text",
      description: "Accessible name — what is progressing",
    },
    showValue: {
      control: "boolean",
      description: "Visible percentage at the end",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "Track and fill color family",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Bar thickness",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Corner rounding",
    },
  },
  render: (args) => (
    <div style={{ width: "20rem" }}>
      <ProgressBar {...args} />
    </div>
  ),
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Determinate progress, reported as numbers a screen reader can read out. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("progressbar", { name: "Uploading photos" });
    /* Real progress semantics — a screen reader hears the numbers. */
    await expect(bar).toHaveAttribute("aria-valuenow", "62");
    await expect(bar).toHaveAttribute("aria-valuemax", "100");
  },
};

/**
 * Shows the percentage on screen as well, for a wait long enough that the reader wants
 * a figure.
 */
export const WithValue: Story = {
  args: { showValue: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("62%")).toBeVisible();
  },
};

/** No value — the sweeping unknown-duration state. */
export const Indeterminate: Story = {
  args: { value: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("progressbar", { name: "Uploading photos" });
    await expect(bar).not.toHaveAttribute("aria-valuenow");
  },
};

/** Every tone — track and fill move together. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {TONES.map((tone) => (
        <ProgressBar
          {...args}
          key={tone}
          tone={tone}
          label={`${tone} progress`}
        />
      ))}
    </div>
  ),
};

/** The bar's thickness. Thicker reads as more important, not as further along. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {SIZES.map((size) => (
        <ProgressBar
          {...args}
          key={size}
          size={size}
          label={`${size} progress`}
        />
      ))}
    </div>
  ),
};

/**
 * Rounding of both track and fill; visible only once the bar is thick enough to have
 * corners.
 */
export const Radii: Story = {
  args: { size: "2xl" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <ProgressBar
          {...args}
          key={radius}
          radius={radius}
          label={`${radius} progress`}
        />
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

/** Values clamp — never overflows the track or reports beyond max. */
export const Clamped: Story = {
  args: { value: 250, showValue: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
  },
};

/* The color a box shows, read back through a canvas: its background painted over every
   ancestor's, so a translucent track is measured as it is seen, in any color syntax. */
function shownColor(element: Element) {
  const context = document.createElement("canvas").getContext("2d")!;
  const layers: string[] = [];
  for (let node: Element | null = element; node; node = node.parentElement)
    layers.unshift(getComputedStyle(node).backgroundColor);
  for (const layer of ["white", ...layers]) {
    context.fillStyle = layer;
    context.fillRect(0, 0, 1, 1);
  }
  return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
}

function contrast(one: Element, two: Element) {
  const luminance = (element: Element) => {
    const [r, g, b] = shownColor(element).map((value) => {
      const channel = value / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
}

/**
 * The fill is what tells how far along it is, so it keeps 3:1 against its own track in
 * every tone (1.4.11); warning fills with its text color, since its yellow can't.
 */
export const FillStandsOutFromTheTrack: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {TONES.map((tone) => (
        <ProgressBar
          {...args}
          key={tone}
          tone={tone}
          label={`${tone} progress`}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    /* Forced colors paints its own pair; FillShowsInForcedColors checks it there. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    /* Each tone under 3:1, with its ratio, so a failure names the tone. */
    const low = TONES.map((tone) => {
      const track = within(canvasElement).getByRole("progressbar", {
        name: `${tone} progress`,
      });
      const fill = track.querySelector('[data-slot="progress-bar-fill"]')!;
      return `${tone} ${contrast(fill, track).toFixed(2)}`;
    }).filter((entry) => Number(entry.split(" ")[1]) < 3);
    await expect(low).toEqual([]);
  },
};

/**
 * Forced colors drops background colors, so the fill takes Highlight there and the
 * track keeps its border; outside it, the fill still differs from the track.
 */
export const FillShowsInForcedColors: Story = {
  args: { value: 40 },
  play: async ({ canvasElement }) => {
    const track = within(canvasElement).getByRole("progressbar");
    const fill = getComputedStyle(
      track.querySelector('[data-slot="progress-bar-fill"]')!,
    );
    await expect(fill.backgroundColor).not.toBe(
      getComputedStyle(track).backgroundColor,
    );
    if (!window.matchMedia("(forced-colors: active)").matches) return;
    await expect(getComputedStyle(track).borderTopWidth).not.toBe("0px");
    /* A probe painted Highlight gives the color the fill must match. */
    const probe = document.createElement("span");
    probe.style.backgroundColor = "Highlight";
    canvasElement.append(probe);
    const highlight = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await expect(fill.backgroundColor).toBe(highlight);
  },
};

/**
 * Under reduced motion the unknown-length bar holds still in the middle of the track,
 * where it can't be read as 40% done. The passes don't emulate reduced motion, so the
 * position is measured only where it is on.
 */
export const StillBarSitsInTheMiddle: Story = {
  args: { value: undefined },
  play: async ({ canvasElement }) => {
    const track = within(canvasElement).getByRole("progressbar");
    const fill = track.querySelector('[data-slot="progress-bar-fill"]')!;
    await expect(fill).toHaveClass("motion-reduce:start-[30%]");
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const outer = track.getBoundingClientRect();
    const inner = fill.getBoundingClientRect();
    await expect(
      Math.abs(inner.left - outer.left - (outer.right - inner.right)),
    ).toBeLessThan(1);
  },
};

/** In right-to-left the fill grows from the right: a 40% fill meets the track's right edge. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { value: 40, showValue: true },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const track = canvas.getByRole("progressbar");
    const outer = track.getBoundingClientRect();
    const inner = track
      .querySelector('[data-slot="progress-bar-fill"]')!
      .getBoundingClientRect();
    /* Forced colors gives the track a border, so measure from inside it. */
    const edge =
      outer.right - parseFloat(getComputedStyle(track).borderRightWidth);
    await expect(Math.abs(inner.right - edge)).toBeLessThan(1);
    await expect(inner.left).toBeGreaterThan(outer.left + outer.width / 2);
    /* The figure sits at the reading end, the left. */
    await expect(
      canvas.getByText("40%").getBoundingClientRect().right,
    ).toBeLessThan(outer.left);
  },
};
