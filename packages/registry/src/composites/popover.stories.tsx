import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Popover, POPOVER_RADII } from "@/ui/composites/popover";
import { Tooltip } from "@/ui/composites/tooltip";
import { SIZES, type Size } from "@/lib/utils/scales";
import {
  ANCHOR_ALIGNS,
  ANCHOR_SIDES,
  type AnchorAlign,
  type AnchorSide,
} from "@/lib/utils/anchor";

const meta = {
  title: "Composites/Overlay/Popover",
  component: Popover,
  args: {
    label: "Filter patterns",
    onOpenChange: fn(),
    children: null,
    trigger: <Button>Filter</Button>,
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
    defaultOpen: {
      control: "boolean",
      description:
        "Whether the panel is open at first, when `open` isn't passed",
    },
    openOnHover: {
      control: "boolean",
      description:
        "Opens the panel while the pointer rests on the trigger, too",
    },
    delay: {
      control: "number",
      description: "With `openOnHover`, milliseconds of hover before it opens",
    },
    closeDelay: {
      control: "number",
      description:
        "With `openOnHover`, milliseconds it stays after the pointer leaves",
    },
    offset: {
      control: "number",
      description: "The space between the trigger and the panel, in pixels",
    },
    matchAnchorWidth: {
      control: "boolean",
      description: "Makes the panel at least as wide as the trigger",
    },
    arrow: {
      control: "boolean",
      description:
        "Draws a small arrow on the panel's edge, pointing at the trigger",
    },
    initialFocus: {
      control: false,
      description:
        "The element to focus when the panel opens, in place of its first control",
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
          <Input label="Author" placeholder="Adeola Lawal" size="sm" />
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

/* Module-level so the story can check the very spy it handed the trigger. */
const onTriggerClick = fn();

/** A panel beside the button that opens it. The page behind can still be used. */
export const Default: Story = {
  render: (args) => (
    <Popover {...args}>Patterns by Adeola Lawal, newest first.</Popover>
  ),
};

/** Each size sets the panel's width and its text. */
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
            <Input label="Author" placeholder="Adeola Lawal" size="sm" />
          </Popover>
        ))}
      </div>
    );
  },
};

/** The corners of the panel, from square to round. */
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
            <Input label="Author" placeholder="Adeola Lawal" size="sm" />
          </Popover>
        ))}
      </div>
    );
  },
};

/** `defaultOpen` opens it at first. */
export const OpenAtFirst: Story = {
  render: () => (
    <Popover
      label="Dyer"
      defaultOpen
      trigger={
        <Button variant="outline" tone="neutral">
          Adeola Lawal
        </Button>
      }
    >
      Dyes indigo cloth at the night market, stall 12.
    </Popover>
  ),
};

/** Each side it can open from. With no room there, it opens on the opposite side. */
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
            <Input label="Author" placeholder="Adeola Lawal" size="sm" />
          </Popover>
        ))}
      </div>
    );
  },
};

/** Where it sits along that side. */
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
            <Input label="Author" placeholder="Adeola Lawal" size="sm" />
          </Popover>
        ))}
      </div>
    );
  },
};

/** `arrow` adds a small arrow that points at the button. */
export const WithArrow: Story = {
  args: { arrow: true, defaultOpen: true },
  render: (args) => (
    <Popover {...args}>Patterns by Adeola Lawal, newest first.</Popover>
  ),
};

/** The label shown as a heading at the top of the panel. */
export const WithVisibleLabel: Story = {
  args: { showLabel: true },
};

/** A panel at least as wide as its trigger, such as under a wide field. */
export const MatchesTheTriggerWidth: Story = {
  render: () => (
    <Popover
      label="Recent searches"
      matchAnchorWidth
      size="xs"
      defaultOpen
      trigger={
        <Button variant="outline" tone="neutral" className="w-80">
          Search patterns
        </Button>
      }
    >
      Indigo wax, kola nut.
    </Popover>
  ),
};

/** Opens while the pointer rests on the trigger, such as a dyer's card; a click still opens it too. */
export const OpenOnHover: Story = {
  render: () => (
    <Popover
      label="Dyer"
      openOnHover
      arrow
      trigger={
        <Button variant="outline" tone="neutral">
          Adeola Lawal
        </Button>
      }
    >
      Dyes indigo cloth at the night market, stall 12.
    </Popover>
  ),
};

/** `className` styles the panel, here with your brand's gradient and rounder corners. Open it to see. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-3xl border-violet-500 bg-linear-to-br from-violet-100 to-fuchsia-100 dark:from-violet-950 dark:to-fuchsia-950 [--accent:var(--color-violet-700)] [--accent-strong:var(--color-violet-800)] dark:[--accent:var(--color-violet-400)] dark:[--accent-strong:var(--color-violet-300)]",
  },
};

/**
 * Without the heading the panel is bare, and the close button goes with it, since they
 * share a row. Escape and a click outside are then the only ways out, which is enough for a panel
 * holding one control, and not enough for one holding a form.
 */
export const NamesThePanel: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    const panel = canvas.getByRole("group", { name: "Filter patterns" });
    /* Named for assistive tech even with nothing on screen saying so. */
    await waitFor(() => expect(panel).toBeVisible());
    await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
  },
};

/** The trigger says whether it is open, and what it controls. */
export const NamesTheButtonsState: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filter" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    /* A group is not a dialog, menu or listbox, so claiming a popup type would mislead. */
    await expect(trigger).not.toHaveAttribute("aria-haspopup");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const panel = canvas.getByRole("group", { name: "Filter patterns" });
    await expect(trigger).toHaveAttribute("aria-controls", panel.id);
  },
};

/** A tooltip between the two still lets the state reach the button. */
export const NamesTheButtonsStateInsideATooltip: Story = {
  tags: ["behavior", "!autodocs"],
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

/** With no state of your own, the trigger opens and closes the panel itself. */
export const ActionsOpenAndCloseWithoutYourState: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <Popover
      label="Dyer"
      trigger={
        <Button variant="outline" tone="neutral">
          Adeola Lawal
        </Button>
      }
    >
      Dyes indigo cloth.
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Adeola Lawal" });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

/** A click outside closes it too, since nothing is blocking the page. */
export const ActionsPressingOutsideCloses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    await userEvent.click(document.body);
    /* It leaves on a transition now, so it is still in the tree for a moment after
		   closing — the wait is the point rather than a flake. */
    await waitFor(() =>
      expect(
        canvas.queryByRole("group", { name: "Filter patterns" }),
      ).toBeNull(),
    );
  },
};

/** The page behind can still be scrolled and pressed while the panel is open. */
export const ActionsPageBehindStaysUsable: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [count, setCount] = useState(0);
    return (
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
        <Popover {...args} open={open} onOpenChange={setOpen}>
          <Input label="Author" placeholder="Adeola Lawal" size="sm" />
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

/**
 * The trigger keeps its own click handler: the panel's toggle runs beside it, even
 * through a tooltip wrapped around the trigger.
 */
export const ActionsTheButtonKeepsItsOwnClick: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Resting the pointer on the trigger opens the panel after the delay, and leaving closes it. */
export const ActionsHoverOpensAndCloses: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <Popover
      label="Dyer"
      openOnHover
      delay={50}
      closeDelay={50}
      trigger={
        <Button variant="outline" tone="neutral">
          Adeola Lawal
        </Button>
      }
    >
      Dyes indigo cloth.
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Adeola Lawal" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.hover(trigger);
    await waitFor(() =>
      expect(trigger).toHaveAttribute("aria-expanded", "true"),
    );
    await userEvent.unhover(trigger);
    await waitFor(() =>
      expect(trigger).toHaveAttribute("aria-expanded", "false"),
    );
  },
};

/** Without `openOnHover`, resting the pointer opens nothing. */
export const ActionsHoverAloneOpensNothing: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <Popover
      label="Dyer"
      trigger={
        <Button variant="outline" tone="neutral">
          Adeola Lawal
        </Button>
      }
    >
      Dyes indigo cloth.
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", {
      name: "Adeola Lawal",
    });
    await userEvent.hover(trigger);
    await new Promise((resolve) => setTimeout(resolve, 500));
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

/** A trigger that isn't an element can't open the panel, so the console says so while you develop. */
export const ActionsTextTriggerWarns: Story = {
  tags: ["behavior", "!autodocs"],
  args: { trigger: "Actions" },
  beforeEach: () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    return () => warn.mockRestore();
  },
  play: async () => {
    await waitFor(() =>
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining("Popover: `trigger` must be an element"),
      ),
    );
  },
};

/** Pressing the button opens the named panel. */
export const ActionsTheButtonOpensThePanel: Story = {
  ...Default,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    await waitFor(() =>
      expect(
        canvas.getByRole("group", { name: "Filter patterns" }),
      ).toBeVisible(),
    );
  },
};

/** Escape closes it and hands focus back to the trigger. */
export const KeyboardEscapeCloses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Filter" });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    /* It leaves on a transition now, so it is still in the tree for a moment after
		   closing — the wait is the point rather than a flake. */
    await waitFor(() =>
      expect(
        canvas.queryByRole("group", { name: "Filter patterns" }),
      ).toBeNull(),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/**
 * Escape closes one layer at a time: a tooltip inside the panel goes first, and only
 * the next press closes the panel.
 */
export const KeyboardEscapeClosesOneLayerAtATime: Story = {
  tags: ["behavior", "!autodocs"],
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
      canvas.getByRole("group", { name: "Filter patterns" }),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(
        canvas.queryByRole("group", { name: "Filter patterns" }),
      ).toBeNull(),
    );
  },
};

/**
 * Tabbing out closes it, so it never stays open behind the reader's focus. Focus
 * stays where they moved it rather than jumping back to the trigger.
 */
export const KeyboardTabbingOutCloses: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
        <Popover {...args} open={open} onOpenChange={setOpen}>
          <Input label="Author" placeholder="Adeola Lawal" size="sm" />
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
        canvas.queryByRole("group", { name: "Filter patterns" }),
      ).toBeNull(),
    );
    await expect(next).toHaveFocus();
  },
};

/** Focus moves into the panel, because the panel holds controls to reach. */
export const FocusMovesIntoThePanel: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    await expect(canvas.getByRole("textbox", { name: "Author" })).toHaveFocus();
  },
};

/** `initialFocus` decides where focus lands when the panel opens, in place of its first control. */
export const FocusStartsWhereYouSay: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render() {
    const [target] = useState(() => ({ current: null as HTMLElement | null }));
    return (
      <Popover
        label="Filter patterns"
        initialFocus={target}
        trigger={
          <Button variant="outline" tone="neutral">
            Filter
          </Button>
        }
      >
        <Input label="Author" size="sm" />
        <Button
          size="sm"
          ref={(node) => {
            target.current = node;
          }}
        >
          Apply
        </Button>
      </Popover>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Apply" })).toHaveFocus(),
    );
    await expect(
      canvas.getByRole("textbox", { name: "Author" }),
    ).not.toHaveFocus();
  },
};

/**
 * However wide its step, the panel stays inside a narrow screen, short of each edge by
 * the 8px the placement keeps, so at 320px nothing scrolls sideways (1.4.10).
 */
export const LayoutFitsANarrowScreen: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <Popover {...args} size="3xl" open={open} onOpenChange={setOpen}>
        <Input label="Author" placeholder="Adeola Lawal" size="sm" />
      </Popover>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
    const panel = canvas.getByRole("group", { name: "Filter patterns" });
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

/** The arrow sticks out of the panel toward the button and lines up with its middle. */
export const LayoutArrowPointsAtTheButton: Story = {
  ...WithArrow,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const panel = await within(canvasElement).findByRole("group");
    const arrow = panel.querySelector('[data-slot="popover-arrow"]');
    if (!arrow) throw new Error("no arrow");
    /* It sticks out of the panel, so a panel that clips what overflows would hide it. */
    await expect(getComputedStyle(panel).overflowY).toBe("visible");
    /* Forced colors draws no arrow. */
    if (!matchMedia("(forced-colors: active)").matches)
      await waitFor(() => {
        const box = panel.getBoundingClientRect();
        const point = arrow.getBoundingClientRect();
        expect(point.bottom > box.bottom || point.top < box.top).toBe(true);
        /* It points at the button, wherever along the edge that is. */
        const button = within(canvasElement)
          .getByRole("button", { name: "Filter" })
          .getBoundingClientRect();
        expect(
          Math.abs(point.left + point.right - button.left - button.right) / 2,
        ).toBeLessThan(2);
      });
  },
};

/**
 * In right-to-left a start-aligned panel meets its trigger's right edge, and
 * `side="start"` opens to the trigger's right.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
            <Input label="Author" placeholder="Adeola Lawal" size="sm" />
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
