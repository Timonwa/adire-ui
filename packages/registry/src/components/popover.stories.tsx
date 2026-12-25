import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Popover, POPOVER_RADII } from "@/ui/components/popover";
import { Tooltip } from "@/ui/components/tooltip";
import { SIZES, type Size } from "@/lib/utils/scales";
import {
  ANCHOR_ALIGNS,
  ANCHOR_SIDES,
  type AnchorAlign,
  type AnchorSide,
} from "@/ui/components/overlay-shared";

const meta = {
  title: "Components/Overlay/Popover",
  component: Popover,
  args: {
    label: "Filter palettes",
    side: "bottom",
    align: "start",
    size: "md",
    radius: "lg",
    showLabel: true,
    /* Supplied so the args type is satisfied; the shared render below owns the
		   open state and the panel's contents. */
    open: false,
    onOpenChange: () => {},
    children: null,
    trigger: (
      <Button variant="outline" tone="neutral">
        Filter
      </Button>
    ),
  },
  argTypes: {
    trigger: {
      control: false,
      description:
        "The control that opens the panel, such as a Button, wired with `aria-expanded` and a click that toggles",
    },
    open: {
      control: false,
      description: "Whether the panel is open, kept in your state",
    },
    onOpenChange: {
      control: false,
      description:
        "Called with the new open state on a trigger click, or `false` on Escape, an outside press or the close button",
    },
    label: {
      control: "text",
      description:
        "The panel's accessible name, and its visible heading with `showLabel`",
    },
    showLabel: {
      control: "boolean",
      description:
        "Shows `label` as a heading in the panel, with a close button beside it",
    },
    side: {
      control: "inline-radio",
      options: [...ANCHOR_SIDES],
      description:
        "The edge of the trigger the panel opens from; it flips when there's no room",
    },
    align: {
      control: "inline-radio",
      options: [...ANCHOR_ALIGNS],
      description: "Where the panel sits along that edge",
    },
    size: {
      control: "inline-radio",
      options: [...SIZES],
      description: "The panel's width, padding and text size together",
    },
    radius: {
      control: "select",
      options: [...POPOVER_RADII],
      description: "The panel's corners",
    },
    closeLabel: {
      control: "text",
      description: "The close button's accessible name, shown with `showLabel`",
    },
    children: {
      control: false,
      description: "What the panel holds: text, a form or other controls",
    },
  },
  parameters: { layout: "centered" },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <Popover {...args} open={open} onOpenChange={setOpen}>
        <div className="flex flex-col gap-2">
          <Input label="Author" placeholder="Ada Lovelace" size="sm" />
          <Button size="sm" onClick={() => setOpen(false)}>
            Apply
          </Button>
        </div>
      </Popover>
    );
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A panel anchored to its trigger, holding content the reader interacts with, while the
 * page behind stays usable.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    await waitFor(() =>
      expect(
        canvas.getByRole("group", { name: "Filter palettes" }),
      ).toBeVisible(),
    );
  },
};

/**
 * Without the heading the panel is bare, and the close button goes with it, since they
 * share a row. Escape and a click outside are then the only ways out, which is enough for a panel
 * holding one control, and not enough for one holding a form.
 */
export const WithoutVisibleLabel: Story = {
  args: { showLabel: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    const panel = canvas.getByRole("group", { name: "Filter palettes" });
    /* Named for assistive tech even with nothing on screen saying so. */
    await waitFor(() => expect(panel).toBeVisible());
    await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
  },
};

/**
 * Every edge it can take. Each is a preference rather than a promise: the panel flips to
 * the opposite edge when there is no room, which is why a story cannot assert where one
 * lands without owning the space around it.
 */
export const Sides: Story = {
  render: function Render(args) {
    const [openSide, setOpenSide] = useState<AnchorSide | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        {ANCHOR_SIDES.map((side) => (
          <Popover
            {...args}
            key={side}
            side={side}
            label={`Filter to the ${side}`}
            open={openSide === side}
            onOpenChange={(next) => setOpenSide(next ? side : null)}
            trigger={
              <Button variant="outline" tone="neutral">
                {side}
              </Button>
            }
          >
            <Input label="Author" placeholder="Ada Lovelace" size="sm" />
          </Popover>
        ))}
      </div>
    );
  },
};

/**
 * Where it sits along that edge. Shown against triggers spread across the row, since
 * against a single centered trigger all three alignments look alike.
 */
export const Aligns: Story = {
  render: function Render(args) {
    const [openAlign, setOpenAlign] = useState<AnchorAlign | null>(null);
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "1rem",
          width: "32rem",
        }}
      >
        {ANCHOR_ALIGNS.map((align) => (
          <Popover
            {...args}
            key={align}
            align={align}
            label={`Filter aligned ${align}`}
            open={openAlign === align}
            onOpenChange={(next) => setOpenAlign(next ? align : null)}
            trigger={
              <Button variant="outline" tone="neutral">
                {align}
              </Button>
            }
          >
            <Input label="Author" placeholder="Ada Lovelace" size="sm" />
          </Popover>
        ))}
      </div>
    );
  },
};

/** The rounding the panel accepts. A popover is small, so it stops short of round. */
export const Radii: Story = {
  render: function Render(args) {
    const [openRadius, setOpenRadius] = useState<
      (typeof POPOVER_RADII)[number] | null
    >(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        {POPOVER_RADII.map((radius) => (
          <Popover
            {...args}
            key={radius}
            radius={radius}
            label={`Filter at ${radius}`}
            open={openRadius === radius}
            onOpenChange={(next) => setOpenRadius(next ? radius : null)}
            trigger={
              <Button variant="outline" tone="neutral">
                {radius}
              </Button>
            }
          >
            <Input label="Author" placeholder="Ada Lovelace" size="sm" />
          </Popover>
        ))}
      </div>
    );
  },
};

/**
 * Panel width and the text inside it. A popover is not modal, so one trigger per step
 * can sit in a row: open any two to compare them.
 */
export const Sizes: Story = {
  render: function Render(args) {
    const [openSize, setOpenSize] = useState<Size | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        {SIZES.map((size) => (
          <Popover
            {...args}
            key={size}
            size={size}
            label={`Filter at ${size}`}
            open={openSize === size}
            onOpenChange={(next) => setOpenSize(next ? size : null)}
            trigger={
              <Button variant="outline" tone="neutral" size={size}>
                {size}
              </Button>
            }
          >
            <Input label="Author" placeholder="Ada Lovelace" size="sm" />
          </Popover>
        ))}
      </div>
    );
  },
};

/**
 * Non-modal: the page behind stays scrollable and clickable while the panel is open.
 * A dialog does the opposite: everything behind it is inert until it closes.
 */
export const PageBehindStaysUsable: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [count, setCount] = useState(0);
    return (
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
        <Popover {...args} open={open} onOpenChange={setOpen}>
          <Input label="Author" placeholder="Ada Lovelace" size="sm" />
        </Popover>
        <Button
          variant="ghost"
          tone="neutral"
          onClick={() => setCount(count + 1)}
        >
          {`Clicked ${count} times`}
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    /* The button behind the open panel still works. */
    await userEvent.click(canvas.getByRole("button", { name: /Clicked/ }));
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Clicked 1 times" }),
      ).toBeVisible(),
    );
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Focus moves into the panel, because the panel holds controls to reach. */
export const FocusMovesIntoThePanel: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    await expect(canvas.getByRole("textbox", { name: "Author" })).toHaveFocus();
  },
};

/** Escape closes it and hands focus back to the trigger. */
export const KeyboardEscapeCloses: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filter" });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    /* It leaves on a transition now, so it is still in the tree for a moment after
		   closing — the wait is the point rather than a flake. */
    await waitFor(() =>
      expect(
        canvas.queryByRole("group", { name: "Filter palettes" }),
      ).toBeNull(),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/**
 * Tabbing out closes it, so it never stays open behind the reader's focus. Focus
 * stays where they moved it rather than jumping back to the trigger.
 */
export const TabbingOutCloses: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
        <Popover {...args} open={open} onOpenChange={setOpen}>
          <Input label="Author" placeholder="Ada Lovelace" size="sm" />
        </Popover>
        <Button variant="ghost" tone="neutral">
          Next on the page
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    await expect(canvas.getByRole("textbox", { name: "Author" })).toHaveFocus();
    const next = canvas.getByRole("button", { name: "Next on the page" });
    next.focus();
    await waitFor(() =>
      expect(
        canvas.queryByRole("group", { name: "Filter palettes" }),
      ).toBeNull(),
    );
    await expect(next).toHaveFocus();
  },
};

/**
 * Escape closes one layer at a time: a tooltip inside the panel goes first, and only
 * the next press closes the panel.
 */
export const EscapeClosesOneLayerAtATime: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <Popover {...args} open={open} onOpenChange={setOpen}>
        <Tooltip content="Keeps every filter you set">
          <Button size="sm">Save view</Button>
        </Tooltip>
      </Popover>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    /* Focus lands on the button inside, which shows its tooltip at once. */
    await waitFor(async () =>
      expect(await canvas.findByRole("tooltip")).toBeVisible(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("tooltip")).toBeNull());
    await expect(
      canvas.getByRole("group", { name: "Filter palettes" }),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(
        canvas.queryByRole("group", { name: "Filter palettes" }),
      ).toBeNull(),
    );
  },
};

/** A click outside closes it too, since nothing is blocking the page. */
export const ClickOutsideCloses: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    await userEvent.click(document.body);
    /* It leaves on a transition now, so it is still in the tree for a moment after
		   closing — the wait is the point rather than a flake. */
    await waitFor(() =>
      expect(
        canvas.queryByRole("group", { name: "Filter palettes" }),
      ).toBeNull(),
    );
  },
};

/** The trigger says whether it is open, and what it controls. */
export const TriggerAnnouncesState: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filter" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    /* A group is not a dialog, menu or listbox, so claiming a popup type would mislead. */
    await expect(trigger).not.toHaveAttribute("aria-haspopup");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const panel = canvas.getByRole("group", { name: "Filter palettes" });
    await expect(trigger).toHaveAttribute("aria-controls", panel.id);
  },
};

/** A tooltip between the two still lets the state reach the button. */
export const TriggerInsideATooltip: Story = {
  args: {
    trigger: (
      <Tooltip content="Narrow the list">
        <Button variant="outline" tone="neutral">
          Filter
        </Button>
      </Tooltip>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filter" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  },
};

/* Module-level so the story can check the very spy it handed the trigger. */
const onTriggerClick = fn();

/**
 * The trigger keeps its own click handler: the panel's toggle runs beside it, even
 * through a tooltip wrapped around the trigger.
 */
export const TriggerKeepsItsOwnClick: Story = {
  args: {
    trigger: (
      <Tooltip content="Narrow the list">
        <Button variant="outline" tone="neutral" onClick={onTriggerClick}>
          Filter
        </Button>
      </Tooltip>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    onTriggerClick.mockClear();
    const trigger = canvas.getByRole("button", { name: "Filter" });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(onTriggerClick).toHaveBeenCalledOnce();
  },
};

/**
 * However wide its step, the panel stays inside a narrow screen, short of each edge by
 * the 8px the placement keeps, so at 320px nothing scrolls sideways (1.4.10).
 */
export const FitsANarrowScreen: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <Popover {...args} size="3xl" open={open} onOpenChange={setOpen}>
        <Input label="Author" placeholder="Ada Lovelace" size="sm" />
      </Popover>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    const panel = canvas.getByRole("group", { name: "Filter palettes" });
    await waitFor(() => expect(panel).toBeVisible());
    const viewport = document.documentElement.clientWidth;
    await expect(getComputedStyle(panel).maxWidth).toBe(
      `${window.innerWidth - 16}px`,
    );
    await expect(panel.getBoundingClientRect().width).toBeLessThanOrEqual(
      viewport - 16,
    );
  },
};

/**
 * In right-to-left a start-aligned panel meets its trigger's right edge, and
 * `side="start"` opens to the trigger's right.
 */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: function Render(args) {
    const [openSide, setOpenSide] = useState<AnchorSide | null>(null);
    return (
      <div style={{ display: "flex", gap: "8rem", padding: "0 20rem" }}>
        {(["bottom", "start"] as const).map((side) => (
          <Popover
            {...args}
            key={side}
            side={side}
            label={`Filter to the ${side}`}
            open={openSide === side}
            onOpenChange={(next) => setOpenSide(next ? side : null)}
            trigger={
              <Button variant="outline" tone="neutral">
                {side}
              </Button>
            }
          >
            <Input label="Author" placeholder="Ada Lovelace" size="sm" />
          </Popover>
        ))}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const below = canvas.getByRole("button", { name: "bottom" });
    await userEvent.click(below);
    const belowPanel = canvas.getByRole("group", {
      name: "Filter to the bottom",
    });
    await waitFor(() =>
      expect(
        Math.abs(
          belowPanel.getBoundingClientRect().right -
            below.getBoundingClientRect().right,
        ),
      ).toBeLessThan(1),
    );
    await userEvent.keyboard("{Escape}");
    const start = canvas.getByRole("button", { name: "start" });
    await userEvent.click(start);
    const startPanel = canvas.getByRole("group", {
      name: "Filter to the start",
    });
    await waitFor(() =>
      expect(startPanel.getBoundingClientRect().left).toBeGreaterThanOrEqual(
        start.getBoundingClientRect().right,
      ),
    );
  },
};
