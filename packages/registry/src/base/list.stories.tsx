import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  LIST_MARKER_ALIGNS,
  LIST_MARKERS,
  LIST_TONES,
  List,
  ListItem,
} from "@/ui/base/list";
import { SIZES } from "@/lib/utils/scales";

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

function CrossIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

const meta = {
  title: "Base/Display/List",
  component: List,
  argTypes: {
    marker: {
      control: "select",
      options: [...LIST_MARKERS],
      description:
        "What marks each item; a numbered or lettered marker renders an `<ol>`, so `start` and `reversed` apply",
    },
    icon: {
      control: false,
      description:
        "An icon before every item, such as a check mark, in place of `marker`; a `ListItem` can set its own",
    },
    tone: {
      control: "select",
      options: [...LIST_TONES],
      description: "The markers' color; a `ListItem` can set its own",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The text size, the marker size and the space between items together",
    },
    markerAlign: {
      control: "select",
      options: [...LIST_MARKER_ALIGNS],
      description:
        "Where a dot or an icon sits against an item that wraps: beside its first line, or its middle",
    },
    start: {
      control: "number",
      description: "The first number of a numbered or lettered list",
    },
    reversed: {
      control: "boolean",
      description: "Counts a numbered or lettered list down instead of up",
    },
  },
  render: (args) => (
    <List {...args}>
      <ListItem>Soak the cloth overnight</ListItem>
      <ListItem>Tie the pattern with raffia</ListItem>
      <ListItem>Dip it in the indigo three times</ListItem>
    </List>
  ),
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The browser's own bullets, in a real list, so a screen reader counts the items. */
export const Default: Story = {};

/** Each tone the markers can take. */
export const Tones: Story = {
  args: { marker: "dot" },
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-6">
      {LIST_TONES.map((tone) => (
        <List {...args} key={tone} tone={tone}>
          <ListItem>First {tone} point</ListItem>
          <ListItem>Second {tone} point</ListItem>
        </List>
      ))}
    </div>
  ),
};

/** Each size sets the text, the marker and the space between items together. */
export const Sizes: Story = {
  args: { marker: "dot", tone: "primary" },
  render: (args) => (
    <div className="grid gap-6">
      {SIZES.map((size) => (
        <List {...args} key={size} size={size}>
          <ListItem>Size {size}, first line</ListItem>
          <ListItem>
            Size {size}, a longer point that wraps onto a second line, with its
            dot beside the first line
          </ListItem>
        </List>
      ))}
    </div>
  ),
};

/** Every marker, from the browser's bullets and numbers to the tone dot and none. */
export const Markers: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-6">
      {LIST_MARKERS.map((marker) => (
        <List {...args} key={marker} marker={marker}>
          <ListItem>{marker}, first</ListItem>
          <ListItem>{marker}, second</ListItem>
        </List>
      ))}
    </div>
  ),
};

/** A numbered list that starts at 4 and counts down. */
export const Numbered: Story = {
  args: { marker: "decimal", start: 4, reversed: true },
};

/** An icon before every item, with one item setting its own icon and tone. */
export const WithIcons: Story = {
  args: { icon: <CheckIcon />, tone: "success" },
  render: (args) => (
    <List {...args}>
      <ListItem>Dyed by hand in natural indigo</ListItem>
      <ListItem>Cut to any length at the market</ListItem>
      <ListItem icon={<CrossIcon />} tone="danger">
        Not for hot washes
      </ListItem>
    </List>
  ),
};

/** `markerAlign="center"` sets the icon beside the middle of an item that wraps. */
export const CenteredMarkers: Story = {
  args: { icon: <CheckIcon />, tone: "primary", markerAlign: "center" },
  render: (args) => (
    <List {...args} className="max-w-64">
      <ListItem>
        Every cloth is washed cold and dried in the shade before it goes to
        market
      </ListItem>
    </List>
  ),
};

/** A List inside a ListItem, for sub-points. */
export const Nested: Story = {
  args: { marker: "decimal" },
  render: (args) => (
    <List {...args}>
      <ListItem>
        Prepare the cloth
        <List marker="lower-alpha" size={args.size}>
          <ListItem>Wash it</ListItem>
          <ListItem>Dry it flat</ListItem>
        </List>
      </ListItem>
      <ListItem>Dye the cloth</ListItem>
    </List>
  ),
};

/** `className` styles the list, here with check marks in place of the dots. */
export const CustomClasses: Story = {
  args: {
    className:
      "list-['✓__'] space-y-4 font-medium marker:font-bold marker:text-green-600",
  },
};

/**
 * A list styled `list-none` keeps `role="list"`, which Safari drops otherwise; one
 * with the browser's markers needs no role.
 */
export const NamesKeepTheListRole: Story = {
  tags: ["behavior", "!autodocs"],
  args: { marker: "dot" },
  render: (args) => (
    <>
      <List {...args} data-testid="dots">
        <ListItem>Dot</ListItem>
      </List>
      <List data-testid="bullets">
        <ListItem>Bullet</ListItem>
      </List>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId("dots")).toHaveAttribute("role", "list");
    await expect(canvas.getByTestId("bullets")).not.toHaveAttribute("role");
  },
};

/**
 * A dot or an icon is drawn, not written: the list already tells a screen reader
 * there are items and how many, so a read-aloud marker would be noise.
 */
export const NamesLeaveOutTheMarkers: Story = {
  tags: ["behavior", "!autodocs"],
  args: { icon: <CheckIcon /> },
  play: async ({ canvasElement }) => {
    const [first] = within(canvasElement).getAllByRole("listitem");
    const marker = first?.querySelector('[data-slot="list-item-marker"]');
    await expect(marker).toHaveAttribute("aria-hidden", "true");
    await expect(first).toHaveTextContent("Soak the cloth overnight");
  },
};

/** A screen reader hears a real bulleted list and counts its three items. */
export const NamesListAndItsItems: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("list");
    await expect(list.tagName).toBe("UL");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
};

/**
 * The dots are background colors, which forced colors drops, so they take the system
 * text color there and the list still looks like a list.
 */
export const StatesDotsShowInForcedColors: Story = {
  tags: ["behavior", "!autodocs"],
  args: { marker: "dot" },
  play: async ({ canvasElement }) => {
    const dot = canvasElement.querySelector(
      '[data-slot="list-item-marker"] > span',
    )!;
    await expect(dot.getBoundingClientRect().width).toBeGreaterThan(0);
    if (!window.matchMedia("(forced-colors: active)").matches) return;
    /* A probe painted Canvas gives the page color the dot must differ from. */
    const probe = document.createElement("span");
    probe.style.backgroundColor = "Canvas";
    canvasElement.append(probe);
    const page = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await expect(getComputedStyle(dot).backgroundColor).not.toBe(page);
  },
};

/** The decimal marker makes an ordered list that keeps the start number and the reversed order it's given. */
export const StatesNumberedStartsAndReverses: Story = {
  ...Numbered,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole("list");
    await expect(list.tagName).toBe("OL");
    await expect(list).toHaveAttribute("start", "4");
    await expect(list).toHaveAttribute("reversed");
  },
};

/** In right to left each marker sits at the right of its line, before the words. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  args: { marker: "dot" },
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const [first] = within(canvasElement).getAllByRole("listitem");
    const marker = first!
      .querySelector('[data-slot="list-item-marker"]')!
      .getBoundingClientRect();
    const words = first!.lastElementChild!.getBoundingClientRect();
    await expect(marker.left).toBeGreaterThanOrEqual(words.right);
  },
};
