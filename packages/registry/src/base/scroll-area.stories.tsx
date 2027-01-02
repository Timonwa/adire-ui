import type { Meta, StoryObj } from "@storybook/react-vite";
import { List, ListItem } from "@/ui/base/list";
import {
  SCROLL_AREA_ORIENTATIONS,
  SCROLL_AREA_SCROLLBARS,
  ScrollArea,
} from "@/ui/base/scroll-area";
import { cn } from "@/lib/utils/cn";

const ORDERS = Array.from(
  { length: 20 },
  (_, index) => `Order ${4800 + index}: indigo wax, ${(index % 5) + 1} yards`,
);

const meta = {
  title: "Base/Display/ScrollArea",
  component: ScrollArea,
  args: {
    label: "Order history",
    className: "h-48 w-72 rounded-md border border-border",
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "Names the area for screen readers, such as Order history; the area is a Tab stop",
    },
    orientation: {
      control: "inline-radio",
      options: [...SCROLL_AREA_ORIENTATIONS],
      description: "The directions the content scrolls in",
    },
    scrollbar: {
      control: "inline-radio",
      options: [...SCROLL_AREA_SCROLLBARS],
      description:
        "How wide the scrollbar is: `thin`, or `auto` for the device's usual width",
    },
  },
  render: (args) => (
    <ScrollArea {...args}>
      <List marker="none" className="p-2">
        {ORDERS.map((order) => (
          <ListItem key={order}>{order}</ListItem>
        ))}
      </List>
    </ScrollArea>
  ),
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The box, with a border here to show its edges, and a list taller than it scrolling inside. */
export const Default: Story = {};

/** The directions it scrolls in: down, sideways, or `both` for content that is too tall and too wide. */
export const Orientations: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      {SCROLL_AREA_ORIENTATIONS.map((orientation) => (
        <div
          key={orientation}
          style={{ display: "grid", gap: "0.375rem", alignContent: "start" }}
        >
          <p className="font-semibold text-muted">{orientation}</p>
          <ScrollArea
            {...args}
            orientation={orientation}
            label={`Order history, ${orientation}`}
            className="h-40 w-56 rounded-md border border-border"
          >
            <List
              marker="none"
              className={cn("p-2", orientation !== "vertical" && "w-max")}
            >
              {ORDERS.slice(0, orientation === "horizontal" ? 4 : 20).map(
                (order) => (
                  <ListItem key={order}>{order}</ListItem>
                ),
              )}
            </List>
          </ScrollArea>
        </div>
      ))}
    </div>
  ),
};

/**
 * The two scrollbars differ only in width: `thin`, or `auto` for the device's usual one. A Mac
 * may hide both until you scroll. The color is your theme's.
 */
export const Scrollbars: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      {SCROLL_AREA_SCROLLBARS.map((scrollbar) => (
        <div key={scrollbar} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{scrollbar}</p>
          <ScrollArea
            {...args}
            scrollbar={scrollbar}
            label={`Order history, ${scrollbar}`}
          >
            <List marker="none" className="p-2">
              {ORDERS.map((order) => (
                <ListItem key={order}>{order}</ListItem>
              ))}
            </List>
          </ScrollArea>
        </div>
      ))}
    </div>
  ),
};

/** `className` sets the box's size, and styles it, here with a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "h-40 w-80 rounded-3xl bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-6",
  },
};
