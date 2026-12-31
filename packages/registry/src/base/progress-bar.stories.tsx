import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { PROGRESS_BAR_ORIENTATIONS, ProgressBar } from "@/ui/base/progress-bar";
import { RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/ProgressBar",
  component: ProgressBar,
  args: {
    value: 62,
    label: "Dyeing the cloths",
  },
  argTypes: {
    locale: {
      control: "text",
      description: "The locale numbers are written in, such as de-DE",
    },
    min: {
      control: "number",
      description: "The value that means nothing is done yet",
    },
    showLabel: {
      control: "boolean",
      description: "Shows the label above the bar and names the bar from it",
    },
    valueLabel: {
      control: false,
      description:
        "Returns the value as words, shown with `showValue` and read as `aria-valuetext`",
    },
    striped: {
      control: "boolean",
      description: "Draws diagonal stripes on the fill",
    },
    orientation: {
      control: "inline-radio",
      options: [...PROGRESS_BAR_ORIENTATIONS],
      description: "Whether the bar runs across or up",
    },
    value: {
      control: { type: "range", min: 0, max: 100 },
      description:
        "How far along the work is, from 0 to `max`; leave it out when the length is unknown",
    },
    max: { control: "number", description: "The value that means done" },
    label: {
      control: "text",
      description: "The accessible name, saying what is progressing",
    },
    showValue: {
      control: "boolean",
      description: "Shows the percentage as text at the end of the bar",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color family of the track and fill",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The bar's thickness",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners of the track and fill",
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

/** Determinate progress, reported as numbers a screen reader can read out. */
export const Default: Story = {};

/** Each tone, on the track and the fill together. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {TONES.map((tone) => (
        <ProgressBar {...args} key={tone} tone={tone} label={tone} showLabel />
      ))}
    </div>
  ),
};

/** Each thickness. A thicker bar reads as more important, not as further along. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {SIZES.map((size) => (
        <ProgressBar {...args} key={size} size={size} label={size} showLabel />
      ))}
    </div>
  ),
};

/** The corners, from square to round, on a bar thick enough to show them. */
export const Radii: Story = {
  args: { size: "2xl" },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <ProgressBar
          {...args}
          key={radius}
          radius={radius}
          label={radius}
          showLabel
        />
      ))}
    </div>
  ),
};

/** The percentage beside the bar, for a wait long enough to want a figure. */
export const WithValue: Story = {
  args: { showValue: true },
};

/** `valueLabel` writes the value your way, in place of the percentage, such as a count or a unit. A screen reader hears the same text. */
export const FormattedValue: Story = {
  args: { showLabel: true, showValue: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "0.75rem", width: "20rem" }}>
      <ProgressBar {...args} label="Percent" />
      <ProgressBar
        {...args}
        label="Count"
        value={8}
        max={12}
        valueLabel={(_percent, value, _min, max) => `${value} of ${max} cloths`}
      />
      <ProgressBar
        {...args}
        label="Unit"
        value={4.5}
        max={6}
        valueLabel={(_percent, value) => `${value} m`}
      />
    </div>
  ),
};

/** `showLabel` shows the label above the bar. */
export const WithLabel: Story = {
  args: { showLabel: true },
};

/** Diagonal stripes on the fill. */
export const Striped: Story = {
  args: { striped: true },
};

/** Upright, filling from the bottom, as in a column of stock levels. */
export const Vertical: Story = {
  args: { orientation: "vertical", showValue: true },
  render: (args) => (
    <div style={{ height: "10rem" }}>
      <ProgressBar {...args} />
    </div>
  ),
};

/** No `value`: a bar sweeps the track while the length of the wait is unknown. */
export const Indeterminate: Story = {
  args: { value: undefined },
};

/** `className` on the component reaches the fill inside it, here for a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "max-w-md **:data-[slot=progress-bar-fill]:bg-linear-to-r **:data-[slot=progress-bar-fill]:from-violet-600 **:data-[slot=progress-bar-fill]:to-fuchsia-600",
  },
};

/**
 * `valueLabel` reaches screen readers as `aria-valuetext`, `min` shifts the start, and with
 * `showLabel` the bar is named by the visible label.
 */
export const NamesReadTheValueInWords: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    value: 15,
    min: 10,
    max: 20,
    showLabel: true,
    valueLabel: (percent: number) => `${percent} percent dyed`,
  },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("progressbar", {
      name: "Dyeing the cloths",
    });
    await expect(bar).toHaveAttribute("aria-valuemin", "10");
    await expect(bar).toHaveAttribute("aria-valuetext", "50 percent dyed");
    await expect(bar).toHaveAttribute("aria-labelledby");
    await expect(bar).not.toHaveAttribute("aria-label");
  },
};

/** `locale` puts the percent sign where the language puts it, here Turkish, which writes "%62". */
export const NamesFollowTheLocale: Story = {
  tags: ["behavior", "!autodocs"],
  args: { locale: "tr-TR", showValue: true },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole("progressbar");
    await expect(bar).toHaveAttribute("aria-valuetext", "%62");
  },
};

/** A screen reader hears the bar's label, its value and its maximum. */
export const NamesReportTheNumbers: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("progressbar", { name: "Dyeing the cloths" });
    /* Real progress semantics — a screen reader hears the numbers. */
    await expect(bar).toHaveAttribute("aria-valuenow", "62");
    await expect(bar).toHaveAttribute("aria-valuemax", "100");
  },
};

/** Without a value, the bar keeps its label and reports no number. */
export const NamesLeaveOutAnUnknownValue: Story = {
  ...Indeterminate,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("progressbar", { name: "Dyeing the cloths" });
    await expect(bar).not.toHaveAttribute("aria-valuenow");
  },
};

/** Values clamp, so the fill never overflows the track or reports more than `max`. */
export const StatesValueStaysInRange: Story = {
  tags: ["behavior", "!autodocs"],
  args: { value: 250, showValue: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
  },
};

/**
 * The fill is what tells how far along it is, so it keeps 3:1 against its own track in
 * every tone (1.4.11); warning fills with a deeper amber, since its yellow can't.
 */
export const StatesFillStandsOutFromTheTrack: Story = {
  tags: ["behavior", "!autodocs"],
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
    /* Forced colors paints its own pair; StatesFillShowsInForcedColors checks it there. */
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
export const StatesFillShowsInForcedColors: Story = {
  tags: ["behavior", "!autodocs"],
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
export const StatesStillBarSitsInTheMiddle: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The percentage is shown on screen when showValue is set. */
export const LayoutValueShowsAsAPercentage: Story = {
  ...WithValue,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("62%")).toBeVisible();
  },
};

/** In right-to-left the fill grows from the right: a 40% fill meets the track's right edge. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
