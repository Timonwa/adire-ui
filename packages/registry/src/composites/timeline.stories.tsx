import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  TIMELINE_MARKERS,
  Timeline,
  TimelineItem,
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
  args: { marker: "number", "aria-label": "Dye a cloth" },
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

/** The steps of a how-to, numbered, each holding a heading and paragraphs of its own. */
export const Default: Story = {};

/** Dated events with a small dot each, such as a dye works' year. */
export const Dots: Story = {
  args: { marker: "dot", "aria-label": "Ada's dye works" },
  render: (args) => (
    <Timeline {...args}>
      <TimelineItem>
        <time className="text-sm text-muted" dateTime="2026-03">
          March 2026
        </time>
        <p className="font-semibold text-heading">Opened at the night market</p>
      </TimelineItem>
      <TimelineItem>
        <time className="text-sm text-muted" dateTime="2026-07">
          July 2026
        </time>
        <p className="font-semibold text-heading">First indigo harvest</p>
      </TimelineItem>
      <TimelineItem>
        <time className="text-sm text-muted" dateTime="2026-11">
          November 2026
        </time>
        <p className="font-semibold text-heading">A second stall</p>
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

/** An item's `tone` colors its marker, such as a delivered order, with the same news in its words. */
export const Tones: Story = {
  args: { marker: "dot", "aria-label": "Order 1042" },
  render: (args) => (
    <Timeline {...args}>
      <TimelineItem>
        <p className="font-semibold text-heading">Ordered, 2 March</p>
      </TimelineItem>
      <TimelineItem tone="warning">
        <p className="font-semibold text-heading">
          Delayed at the dye works, 4 March
        </p>
      </TimelineItem>
      <TimelineItem tone="success">
        <p className="font-semibold text-heading">Delivered, 9 March</p>
      </TimelineItem>
    </Timeline>
  ),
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

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * A plain list of three with real headings inside. The markers are hidden, since the
 * list gives the count, a number marker counts its item, and the rule stops at the last.
 */
export const APlainList: Story = {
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
export const DotsHaveNoNumber: Story = {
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

/** In right to left each marker sits at the right of its content. */
export const RightToLeft: Story = {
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
