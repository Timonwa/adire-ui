import type { Meta, StoryObj } from "@storybook/react-vite";
import { createRef } from "react";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";
import { Card } from "@/ui/composites/card";
import { SPLITTER_ORIENTATIONS, Splitter } from "@/ui/composites/splitter";

function Panel({ children }: { children: string }) {
  return <div style={{ padding: "1rem", height: "100%" }}>{children}</div>;
}

const meta = {
  title: "Composites/Display/Splitter",
  component: Splitter,
  args: {
    label: "Resize the pattern list",
    onSizeChange: fn(),
    children: [
      <Panel key="list">Patterns: Eleko, Oniko, Alabere</Panel>,
      <Panel key="view">The Eleko pattern, opened</Panel>,
    ],
  },
  argTypes: {
    children: { control: false, description: "The two panels, in order" },
    label: { control: "text", description: "The separator's accessible name" },
    orientation: {
      control: "inline-radio",
      options: [...SPLITTER_ORIENTATIONS],
      description: "Side by side, or one above the other",
    },
    size: {
      control: false,
      description: "The first panel's share, to control it",
    },
    defaultSize: {
      control: "number",
      description: "The first panel's share at first",
    },
    onSizeChange: {
      control: false,
      description: "Called with the first panel's new share",
    },
    min: {
      control: "number",
      description: "The smallest share of the first panel",
    },
    max: {
      control: "number",
      description: "The largest share of the first panel",
    },
    step: {
      control: "number",
      description: "How much an arrow key moves the separator",
    },
  },
  parameters: { layout: "padded" },
  decorators: [(Story) => <Card className="grid h-56 p-0">{Story()}</Card>],
} satisfies Meta<typeof Splitter>;

export default meta;
type Story = StoryObj<typeof meta>;

const splitterRef = createRef<HTMLDivElement>();

/** Two panels side by side, with a line between them to drag. */
export const Default: Story = {};

/**
 * `defaultSize` sets the first panel's share, and `min` and `max` how small and large it
 * can get, all in percent.
 */
export const WithLimits: Story = {
  args: { defaultSize: 40, min: 20, max: 80 },
};

/**
 * `step` sets how far one press of an arrow key moves the line, here 20% of the space in
 * place of 5%. Click the line, then press the left and right arrow keys. Dragging isn't
 * affected.
 */
export const CustomStep: Story = {
  args: { step: 20 },
};

/** One panel above the other. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** `className` on the component reaches the handle inside it, here for a thicker one with a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "**:data-[slot=splitter-handle]:w-1.5 **:data-[slot=splitter-handle]:bg-linear-to-b **:data-[slot=splitter-handle]:from-violet-600 **:data-[slot=splitter-handle]:to-fuchsia-600 **:data-[slot=splitter-handle]:*:hidden",
  },
};

/** Dragging the separator resizes the first panel to where the pointer is. */
export const ActionsDraggingResizes: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator");
    const root = canvasElement.querySelector(
      '[data-slot="splitter"]',
    ) as HTMLElement;
    const box = root.getBoundingClientRect();
    const rtl = document.documentElement.dir === "rtl";
    /* Three fifths of the way along, from the reading start. */
    const x = rtl ? box.right - box.width * 0.6 : box.left + box.width * 0.6;
    fireEvent.pointerDown(handle, {
      pointerId: 1,
      clientX: box.left,
      clientY: box.top + 10,
    });
    fireEvent.pointerMove(handle, {
      pointerId: 1,
      clientX: x,
      clientY: box.top + 10,
    });
    fireEvent.pointerUp(handle, { pointerId: 1 });
    await expect(args.onSizeChange).toHaveBeenLastCalledWith(60);
  },
};

/** A `ref` reaches the outer box. */
export const ActionsTakeARef: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => <Splitter {...args} ref={splitterRef} />,
  play: async ({ canvasElement }) => {
    await expect(splitterRef.current).not.toBeNull();
    await expect(splitterRef.current).toBe(
      canvasElement.querySelector('[data-slot="splitter"]'),
    );
  },
};

/** The separator reports its value; the arrows step it, Home and End reach the limits, and the panel follows. */
export const KeyboardResizes: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithLimits.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const handle = canvas.getByRole("separator", {
      name: "Resize the pattern list",
    });
    await expect(handle).toHaveAttribute("aria-valuenow", "40");
    await expect(handle).toHaveAttribute("aria-orientation", "vertical");
    const grow =
      document.documentElement.dir === "rtl" ? "{ArrowLeft}" : "{ArrowRight}";
    handle.focus();
    await userEvent.keyboard(grow);
    await expect(args.onSizeChange).toHaveBeenLastCalledWith(45);
    await userEvent.keyboard("{End}");
    await expect(handle).toHaveAttribute("aria-valuenow", "80");
    await userEvent.keyboard(grow);
    await expect(handle).toHaveAttribute("aria-valuenow", "80");
    /* Past the limit, nothing new is reported. */
    await expect(args.onSizeChange).not.toHaveBeenCalledWith(85);
    await userEvent.keyboard("{Home}");
    await expect(handle).toHaveAttribute("aria-valuenow", "20");
    const first = canvasElement.querySelector(
      '[data-slot="splitter-first"]',
    ) as HTMLElement;
    const root = canvasElement.querySelector(
      '[data-slot="splitter"]',
    ) as HTMLElement;
    await expect(
      Math.round(
        (first.getBoundingClientRect().width /
          root.getBoundingClientRect().width) *
          100,
      ),
    ).toBe(20);
  },
};

/** In a column, Down grows the first panel and the separator runs across. */
export const KeyboardVerticalUsesUpAndDown: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithLimits.args, orientation: "vertical" },
  play: async ({ args, canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator");
    await expect(handle).toHaveAttribute("aria-orientation", "horizontal");
    handle.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(args.onSizeChange).toHaveBeenLastCalledWith(45);
    await userEvent.keyboard("{ArrowRight}");
    await expect(args.onSizeChange).toHaveBeenCalledTimes(1);
  },
};

/** In right to left the first panel sits at the right, and the left arrow grows it. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithLimits.args },
  globals: { dir: "rtl" },
  play: async ({ args, canvasElement }) => {
    const first = canvasElement.querySelector(
      '[data-slot="splitter-first"]',
    ) as HTMLElement;
    const second = canvasElement.querySelector(
      '[data-slot="splitter-second"]',
    ) as HTMLElement;
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      second.getBoundingClientRect().left,
    );
    const handle = within(canvasElement).getByRole("separator");
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(args.onSizeChange).toHaveBeenLastCalledWith(45);
  },
};
