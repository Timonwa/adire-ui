import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { METER_TONES, Meter } from "@/ui/composites/meter";
import { RADIUS_STEPS, SIZES } from "@/lib/utils/scales";

const kg = (amount: number) => `${amount} kg`;

const NAIRA = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

const meta = {
  title: "Composites/Display/Meter",
  component: Meter,
  args: {
    label: "Indigo used",
    value: 4.2,
    limit: 10,
  },
  argTypes: {
    sections: {
      control: false,
      description:
        "The parts of the whole, each in its own tone, named with its amount in a legend under the bar",
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The corners of the bar",
    },
    locale: {
      control: "text",
      description: "The locale the default formatter writes numbers in",
    },
    value: {
      control: "number",
      description: "How much is used, in the same unit as limit",
    },
    limit: { control: "number", description: "The most that can be used" },
    label: {
      control: "text",
      description: "Names the quota, and the meter for screen readers",
    },
    formatValue: {
      control: false,
      description: "Formats both numbers, on screen and for screen readers",
    },
    thresholds: {
      control: false,
      description:
        "The fractions of the limit at which the bar goes from green to amber, then red; left out, it keeps its tone",
    },
    tone: {
      control: "inline-radio",
      options: [...METER_TONES],
      description:
        "The fill's color, and where it starts when there are thresholds",
    },
    thresholdTones: {
      control: false,
      description: "Your own tones past each threshold, for amber and red",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The bar's thickness and the text around it",
    },
    summary: {
      control: false,
      description: "Replaces the line beside the label",
    },
    amountLabel: {
      control: false,
      description:
        "Writes the used and limit amounts as one line, for translation",
    },
    overLabel: {
      control: false,
      description: "Writes the amount over the limit, for translation",
    },
    description: {
      control: "text",
      description: "A line under the bar, such as what happens at the limit",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Meter>;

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

/* An amount in each part of the range, on both sides of the two thresholds, and one past it. */
const THRESHOLDS = { warning: 0.8, danger: 0.95 };
const LEVELS = [
  { name: "Empty", value: 0 },
  { name: "Light", value: 2 },
  { name: "Halfway", value: 5 },
  { name: "Nearly full", value: 8.4 },
  { name: "Almost full", value: 9.8 },
  { name: "Over the limit", value: 11.5 },
];

/* Every fill a meter can show: each resting tone, then the warning and danger levels. */
const FILLS = [
  ...METER_TONES.map((tone) => ({ name: tone, tone, value: 4.2 })),
  { name: "success", tone: undefined, value: 4.2 },
  { name: "warning", tone: "primary" as const, value: 8.4 },
  { name: "danger", tone: "primary" as const, value: 9.8 },
];

/* The color of each meter's fill, in the order they're drawn. */
function fillColors(canvasElement: HTMLElement) {
  return [...canvasElement.querySelectorAll('[data-slot="meter-fill"]')].map(
    (fill) => getComputedStyle(fill).backgroundColor,
  );
}

/** How much of a limit is used. */
export const Default: Story = {};

/** Each tone it can take. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "26rem" }}>
      {METER_TONES.map((tone) => (
        <Meter {...args} key={tone} tone={tone} label={tone} />
      ))}
    </div>
  ),
};

/** Each size sets the bar and the text around it. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "26rem" }}>
      {SIZES.map((size) => (
        <Meter {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** The corners of the bar, from square to round, at a size that shows them. */
export const Radii: Story = {
  args: { size: "2xl" },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <Meter {...args} key={radius} radius={radius} label={radius} />
      ))}
    </div>
  ),
};

/** `formatValue` writes each amount your way, such as a currency or a unit, and `amountLabel` writes the whole line, such as a count of bags. */
export const FormattedValue: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <Meter
        {...args}
        label="Currency"
        value={32_000}
        limit={50_000}
        formatValue={(naira) => NAIRA.format(naira)}
      />
      <Meter {...args} label="Unit" formatValue={(amount) => `${amount} kg`} />
      <Meter
        {...args}
        label="Count"
        value={14}
        limit={20}
        amountLabel={(used, limit) => `${used} of ${limit} bags`}
      />
    </div>
  ),
};

/** A line under the bar, such as what to do before the limit. */
export const WithDescription: Story = {
  args: { description: "Order more before the next workshop." },
};

/** `summary` replaces the line of numbers. */
export const WithYourOwnWords: Story = {
  args: { formatValue: kg, summary: "5.8 kg left" },
};

/** Numbers written in another locale by the default formatter, such as German's "1.234". */
export const InAnotherLocale: Story = {
  args: {
    formatValue: undefined,
    label: "Indigo verbraucht",
    value: 1234,
    limit: 5000,
    locale: "de-DE",
    amountLabel: (used: string, limit: string) => `${used} von ${limit}`,
  },
};

/** What the indigo went on, each in its own tone, named with its amount under the bar. */
export const WithSections: Story = {
  args: {
    sections: [
      { label: "Wraps", value: 4.1 },
      { label: "Scarves", value: 2.3 },
      { label: "Bedding", value: 0.8 },
    ],
  },
};

/** `thresholds` takes the bar from green to amber, then to red, here at 80% and 95% of the limit. */
export const WithThresholds: Story = {
  args: { formatValue: kg, thresholds: THRESHOLDS },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: "26rem" }}>
      {LEVELS.map(({ name, value }) => (
        <Meter {...args} key={name} label={name} value={value} />
      ))}
    </div>
  ),
};

/** `tone` and `thresholdTones` replace the green, amber and red, here for a meter where filling up is good news. */
export const WithThresholdTones: Story = {
  ...WithThresholds,
  args: {
    ...WithThresholds.args,
    tone: "neutral",
    thresholdTones: { warning: "primary", danger: "success" },
  },
};

/** Nothing used, with the empty bar still there to show the limit. */
export const Empty: Story = {
  args: { value: 0 },
};

/** Over the limit, it says by how much, since a full bar can't. */
export const OverTheLimit: Story = {
  args: { formatValue: kg, value: 11.5 },
};

/** `className` on the component reaches the fill inside it, here for a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "max-w-md **:data-[slot=meter-fill]:bg-linear-to-r **:data-[slot=meter-fill]:from-violet-600 **:data-[slot=meter-fill]:to-fuchsia-600",
  },
};

/**
 * A meter, not a progress bar: progress measures a task moving to completion, a
 * meter a level within a range. The value read out is the formatted line, not a
 * percentage, so it matches what is on screen.
 */
export const NamesItAsAMeter: Story = {
  tags: ["behavior", "!autodocs"],
  args: { formatValue: kg },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole("meter", { name: "Indigo used" });
    await expect(meter).toHaveAttribute("aria-valuenow", "4.2");
    await expect(meter).toHaveAttribute("aria-valuemax", "10");
    await expect(meter).toHaveAttribute("aria-valuetext", "4.2 kg of 10 kg");
  },
};

/**
 * A label that isn't plain text still names the meter: the meter points at the label
 * on screen rather than copying a string into its own name.
 */
export const NamesItByItsLabel: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    formatValue: kg,
    label: (
      <>
        <strong>Indigo</strong> used
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("meter", { name: "Indigo used" }),
    ).toBeVisible();
  },
};

/** Sections add up to the amount used, and each is named with its amount in words, not by color alone. */
export const NamesEachSection: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    sections: [
      { label: "Wraps", value: 4 },
      { label: "Scarves", value: 2 },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("meter")).toHaveAttribute(
      "aria-valuenow",
      "6",
    );
    const legend = canvasElement.querySelector('[data-slot="meter-legend"]')!;
    await expect(
      within(legend as HTMLElement).getByText("Wraps"),
    ).toBeVisible();
    await expect(
      within(legend as HTMLElement).getByText("Scarves"),
    ).toBeVisible();
    await expect(
      canvasElement.querySelectorAll('[data-slot="meter-section"]'),
    ).toHaveLength(2);
    /* No single fill once there are sections. */
    await expect(
      canvasElement.querySelector('[data-slot="meter-fill"]'),
    ).toBeNull();
  },
};

/**
 * The words around the numbers come from `amountLabel` and `overLabel`, so an app can
 * translate them; the bar's value and its description read the same words.
 */
export const NamesReadYourOwnWords: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    formatValue: kg,
    label: "Indigo utilisé",
    value: 11.5,
    amountLabel: (used: string, limit: string) => `${used} sur ${limit}`,
    overLabel: (amount: string) => `Dépassé de ${amount}`,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole("meter", { name: "Indigo utilisé" });
    await expect(meter).toHaveAttribute("aria-valuetext", "11.5 kg sur 10 kg");
    await expect(meter).toHaveAccessibleDescription("Dépassé de 1.5 kg");
    await expect(canvas.getByText("11.5 kg sur 10 kg")).toBeVisible();
    await expect(canvas.queryByText(/ of |Over by/)).toBeNull();
  },
};

/** The default formatter writes numbers in `locale`, unlike the fixed default. */
export const NamesFollowTheLocale: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    formatValue: undefined,
    value: 1234,
    limit: 5000,
    locale: "de-DE",
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("meter")).toHaveAttribute(
      "aria-valuetext",
      "1.234 of 5.000",
    );
  },
};

/** The numbers are always on screen, so the tone is never the only warning. */
export const StatesNumbersAreAlwaysShown: Story = {
  tags: ["behavior", "!autodocs"],
  args: { formatValue: kg },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("4.2 kg of 10 kg")).toBeVisible();
  },
};

/**
 * Over the limit the meter's value stays inside its range, as a meter's must, while
 * the real figure is read out and the overage is its description.
 */
export const StatesOverTheLimitStaysInRange: Story = {
  tags: ["behavior", "!autodocs"],
  args: { formatValue: kg, value: 11.5 },
  play: async ({ canvasElement }) => {
    const meter = within(canvasElement).getByRole("meter", {
      name: "Indigo used",
    });
    await expect(meter).toHaveAttribute("aria-valuenow", "10");
    await expect(meter).toHaveAttribute("aria-valuemax", "10");
    await expect(meter).toHaveAttribute("aria-valuetext", "11.5 kg of 10 kg");
    await expect(meter).toHaveAccessibleDescription("Over by 1.5 kg");
  },
};

/** Without `thresholds`, a meter that's nearly full looks the same as one that's nearly empty. */
export const StatesKeepsItsToneByDefault: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "26rem" }}>
      {LEVELS.map(({ name, value }) => (
        <Meter {...args} key={name} label={name} value={value} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(new Set(fillColors(canvasElement)).size).toBe(1);
  },
};

/** With `thresholds`, the fill changes at each one and nowhere else. */
export const StatesTurnsAtEachThreshold: Story = {
  ...WithThresholds,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const [empty, light, halfway, nearlyFull, almostFull, over] =
      fillColors(canvasElement);
    await expect([light, halfway]).toEqual([empty, empty]);
    await expect(over).toBe(almostFull);
    /* Forced colors paints every fill Highlight, so the numbers carry the level there. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    await expect(new Set([empty, nearlyFull, almostFull]).size).toBe(3);
  },
};

/** Your own tones reach the fill at each level, matched against plain meters in the same tones. */
export const StatesTakesYourOwnTones: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "26rem" }}>
      {[8.4, 9.8].map((value) => (
        <Meter
          {...args}
          key={value}
          label={`${value} kg`}
          value={value}
          thresholds={THRESHOLDS}
          thresholdTones={{ warning: "neutral", danger: "primary" }}
        />
      ))}
      <Meter {...args} label="neutral" tone="neutral" />
      <Meter {...args} label="primary" tone="primary" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [warning, danger, neutral, primary] = fillColors(canvasElement);
    await expect([warning, danger]).toEqual([neutral, primary]);
    /* Forced colors paints every fill Highlight. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    await expect(warning).not.toBe(danger);
  },
};

/**
 * The fill is what shows how much is used, so it keeps 3:1 against the track in every
 * tone and level (1.4.11); the warning level fills with a deeper amber, since its
 * yellow can't.
 */
export const StatesFillStandsOutFromTheTrack: Story = {
  tags: ["behavior", "!autodocs"],
  args: { thresholds: THRESHOLDS },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "26rem" }}>
      {FILLS.map((fill) => (
        <Meter
          {...args}
          key={fill.name}
          tone={fill.tone}
          value={fill.value}
          label={fill.name}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    /* Forced colors paints its own pair; StatesFillShowsInForcedColors checks it there. */
    if (window.matchMedia("(forced-colors: active)").matches) return;
    /* Each fill under 3:1, with its ratio, so a failure names the fill. */
    const low = FILLS.map(({ name }) => {
      const track = within(canvasElement).getByRole("meter", { name });
      const fill = track.querySelector('[data-slot="meter-fill"]')!;
      return `${name} ${contrast(fill, track).toFixed(2)}`;
    }).filter((entry) => Number(entry.split(" ")[1]) < 3);
    await expect(low).toEqual([]);
  },
};

/**
 * Forced colors drops background colors, so the fill takes Highlight there and the
 * track keeps a border; outside it, the fill still differs from the track.
 */
export const StatesFillShowsInForcedColors: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const track = within(canvasElement).getByRole("meter");
    const fill = getComputedStyle(
      track.querySelector('[data-slot="meter-fill"]')!,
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

/** Past the limit, the words say how much it's over by. */
export const StatesOverTheLimitSaysByHowMuch: Story = {
  ...OverTheLimit,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Over by 1.5 kg")).toBeVisible();
  },
};

/** In right to left the fill grows from the right, so it meets the track's right edge. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const track = within(canvasElement).getByRole("meter");
    const fill = track
      .querySelector('[data-slot="meter-fill"]')!
      .getBoundingClientRect();
    const box = track.getBoundingClientRect();
    /* Within the 1px border forced colors adds to the track. */
    await expect(Math.abs(fill.right - box.right)).toBeLessThanOrEqual(1);
    await expect(fill.left - box.left).toBeGreaterThan(box.width / 4);
  },
};
