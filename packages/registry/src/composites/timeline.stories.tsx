import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  TIMELINE_MARKERS,
  Timeline,
  TimelineItem,
  TIMELINE_TONES,
} from "@/ui/composites/timeline";

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

const meta = {
  title: "Composites/Display/Timeline",
  component: Timeline,
  args: { "aria-label": "Dye a cloth" },
  argTypes: {
    marker: {
      control: "inline-radio",
      options: [...TIMELINE_MARKERS],
      description:
        "What marks each item: `number` for the steps of a how-to, `dot` for dated events",
    },
  },
  render: (args) => (
    <Timeline {...args}>
      <TimelineItem>
        <h3 className="text-xl font-semibold tracking-tight text-heading">
          Draw the pattern
        </h3>
        <p className="text-muted">
          Paint the design onto the cloth with cassava paste and let it dry.
        </p>
      </TimelineItem>
      <TimelineItem>
        <h3 className="text-xl font-semibold tracking-tight text-heading">
          Dip in indigo
        </h3>
        <p className="text-muted">
          Lower the cloth into the dye, lift it into the air, and dip again
          until the blue is as deep as you want.
        </p>
      </TimelineItem>
      <TimelineItem>
        <h3 className="text-xl font-semibold tracking-tight text-heading">
          Wash out the paste
        </h3>
        <p className="text-muted">
          Scrape and rinse the paste away, and the pattern shows pale against
          the blue.
        </p>
      </TimelineItem>
    </Timeline>
  ),
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The steps of a how-to, numbered, each with a heading and text of its own. */
export const Default: Story = {};

/** What marks each item: its number for steps in order, or a dot for events by date. */
export const Markers: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {TIMELINE_MARKERS.map((marker) => (
        <div key={marker} style={{ display: "grid", gap: "0.75rem" }}>
          <p className="font-semibold text-muted">{marker}</p>
          <Timeline marker={marker} aria-label={marker}>
            <TimelineItem>
              <p className="font-semibold text-heading">Draw the pattern</p>
            </TimelineItem>
            <TimelineItem>
              <p className="font-semibold text-heading">Dip in indigo</p>
            </TimelineItem>
            <TimelineItem>
              <p className="font-semibold text-heading">Wash out the paste</p>
            </TimelineItem>
          </Timeline>
        </div>
      ))}
    </div>
  ),
};

/** Each tone an item's marker can take. */
export const Tones: Story = {
  args: { "aria-label": "Tones" },
  render: (args) => (
    <Timeline {...args}>
      {TIMELINE_TONES.map((tone) => (
        <TimelineItem key={tone} tone={tone}>
          <p className="font-semibold text-heading">{tone}</p>
        </TimelineItem>
      ))}
    </Timeline>
  ),
};

/** A color of your own on one item's marker, through the item's `className`. */
export const CustomMarkerColor: Story = {
  render: (args) => (
    <Timeline {...args}>
      <TimelineItem>
        <p className="font-semibold text-heading">Draw the pattern</p>
      </TimelineItem>
      <TimelineItem className="**:data-[slot=timeline-marker]:border-violet-700 **:data-[slot=timeline-marker]:bg-violet-700 **:data-[slot=timeline-marker]:text-white">
        <p className="font-semibold text-heading">Dip in indigo</p>
      </TimelineItem>
      <TimelineItem>
        <p className="font-semibold text-heading">Wash out the paste</p>
      </TimelineItem>
    </Timeline>
  ),
};

/** An item's own icon in place of its number, such as a tick on a step already done. */
export const WithIcons: Story = {
  render: (args) => (
    <Timeline {...args}>
      <TimelineItem icon={<CheckIcon />}>
        <p className="font-semibold text-heading">Draw the pattern</p>
      </TimelineItem>
      <TimelineItem>
        <p className="font-semibold text-heading">Dip in indigo</p>
      </TimelineItem>
    </Timeline>
  ),
};

/** Events by date, with a tone on the items that need it and the same news in their words. */
export const OrderUpdates: Story = {
  args: { marker: "dot", "aria-label": "Order 1042" },
  render: (args) => (
    <Timeline {...args}>
      <TimelineItem>
        <time className="text-sm text-muted" dateTime="2026-03-02">
          2 March
        </time>
        <p className="font-semibold text-heading">Ordered</p>
      </TimelineItem>
      <TimelineItem tone="warning">
        <time className="text-sm text-muted" dateTime="2026-03-04">
          4 March
        </time>
        <p className="font-semibold text-heading">Delayed at the dye works</p>
      </TimelineItem>
      <TimelineItem tone="success">
        <time className="text-sm text-muted" dateTime="2026-03-09">
          9 March
        </time>
        <p className="font-semibold text-heading">Delivered</p>
      </TimelineItem>
    </Timeline>
  ),
};

/** `className` on the component reaches the markers inside it, here for a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=timeline-marker]:border-0 **:data-[slot=timeline-marker]:bg-linear-to-r **:data-[slot=timeline-marker]:from-violet-700 **:data-[slot=timeline-marker]:to-fuchsia-700 **:data-[slot=timeline-marker]:text-white",
  },
};

/**
 * A plain list of three with real headings inside. The markers are hidden, since the
 * list gives the count, a number marker counts its item, and the rule stops at the last.
 */
export const NamesAPlainList: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list", { name: "Dye a cloth" });
    const items = within(list).getAllByRole("listitem");
    await expect(items).toHaveLength(3);
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Dip in indigo" }),
    ).toBeVisible();
    const marker = items[1]?.querySelector('[data-slot="timeline-marker"]');
    await expect(marker).toHaveAttribute("aria-hidden", "true");
    await expect(
      getComputedStyle(marker ?? document.body, "::before").content,
    ).toMatch(/counter\(timeline-item\)|"2"/);
    const rule = (item: HTMLElement | undefined) =>
      getComputedStyle(
        item?.querySelector('[data-slot="timeline-rule"]') ?? document.body,
      ).display;
    await expect(rule(items[0])).not.toBe("none");
    await expect(rule(items[2])).toBe("none");
  },
};

/** With dots, the marker shows no number and shrinks to a dot. */
export const StatesDotsHaveNoNumber: Story = {
  tags: ["behavior", "!autodocs"],
  args: { marker: "dot" },
  play: async ({ canvasElement }) => {
    const [item] = within(canvasElement).getAllByRole("listitem");
    const marker = item!.querySelector('[data-slot="timeline-marker"]')!;
    await expect(getComputedStyle(marker, "::before").content).toMatch(
      /none|normal/,
    );
    await expect(marker.getBoundingClientRect().width).toBeLessThan(20);
  },
};

/** A marker with a tone has a different color from a plain one. */
export const LayoutToneColorsTheMarker: Story = {
  ...OrderUpdates,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const markers = canvasElement.querySelectorAll<HTMLElement>(
      '[data-slot="timeline-marker"]',
    );
    const [plain, , delivered] = [...markers].map(
      (marker) => getComputedStyle(marker).backgroundColor,
    );
    /* Forced colors paints every dot the system color, by design. */
    if (!matchMedia("(forced-colors: active)").matches) {
      await expect(delivered).not.toBe(plain);
    }
  },
};

/** In right to left each marker sits at the right of its content. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const [item] = within(canvasElement).getAllByRole("listitem");
    const marker = item!
      .querySelector('[data-slot="timeline-marker"]')!
      .getBoundingClientRect();
    const content = item!
      .querySelector('[data-slot="timeline-content"]')!
      .getBoundingClientRect();
    await expect(marker.left).toBeGreaterThanOrEqual(content.right);
  },
};
