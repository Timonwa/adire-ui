import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { IconButton } from "@/ui/base/icon-button";
import { Button } from "@/ui/base/button";
import { Tooltip } from "@/ui/composites/tooltip";
import { SIZES } from "@/lib/utils/scales";
import { ANCHOR_ALIGNS, ANCHOR_SIDES } from "@/lib/utils/anchor";

const meta = {
  title: "Composites/Overlay/Tooltip",
  component: Tooltip,
  args: {
    content: "Orders you have not shipped yet",
    children: <Button>Pending</Button>,
  },
  argTypes: {
    arrow: {
      control: "boolean",
      description:
        "Draws a small arrow on the tip's edge, pointing at the control",
    },
    offset: {
      control: "number",
      description: "The space between the control and the tip, in pixels",
    },
    closeDelay: {
      control: "number",
      description: "Milliseconds the tip stays after the pointer leaves",
    },
    disabled: { control: "boolean", description: "Stops the tip showing" },
    open: {
      control: false,
      description: "Whether the tip shows, for a tip you control",
    },
    defaultOpen: {
      control: "boolean",
      description: "Whether the tip shows at first, when `open` isn't passed",
    },
    onOpenChange: {
      control: false,
      description: "Called with the new state when the tip opens or closes",
    },
    content: {
      control: "text",
      description: "The tip's text: a short phrase, never links or buttons",
    },
    children: {
      control: false,
      description:
        "The one focusable element the tip describes, such as a Button",
    },
    side: {
      control: "inline-radio",
      options: [...ANCHOR_SIDES],
      description:
        "The edge of the child the tip opens from; it flips when there's no room",
    },
    align: {
      control: "inline-radio",
      options: [...ANCHOR_ALIGNS],
      description: "Where the tip sits along that edge",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The tip's padding and text size together",
    },
    delay: {
      control: "number",
      description:
        "Milliseconds of hover before the tip shows; keyboard focus shows it at once",
    },
    asLabel: {
      control: "boolean",
      description:
        "Makes the tip the child's accessible name instead of its description",
    },
    className: {
      control: "text",
      description: "Classes for the tip itself",
    },
    wrapperClassName: {
      control: "text",
      description:
        "Classes for the box around the child, such as `flex-1` where the child must fill a flex row",
    },
    onClick: {
      control: false,
      description:
        "Runs after the child's own `onClick`, unless that calls `preventDefault()`; a Popover or Menu wrapped around the Tooltip opens through it",
    },
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A short note about a control. Hover over it, or reach it with the Tab key. */
export const Default: Story = {};

/** Each size sets the tip's padding and text together. Match it to the control. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <Tooltip {...args} key={size} size={size} content={size}>
          <Button variant="outline" tone="neutral" size={size}>
            {size}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/** `defaultOpen` shows it from the start, such as to point out something new. */
export const OpenAtFirst: Story = {
  args: { defaultOpen: true },
};

/** Each side it can show on. With no room there, it shows on the opposite side. */
export const Sides: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "2rem" }}>
      {ANCHOR_SIDES.map((side) => (
        <Tooltip {...args} key={side} side={side} content={side}>
          <Button variant="outline" tone="neutral">
            {side}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/** Where it sits along that side. */
export const Aligns: Story = {
  render: (args) => (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: "1rem",
        width: "28rem",
      }}
    >
      {ANCHOR_ALIGNS.map((align) => (
        <Tooltip {...args} key={align} align={align} content={align}>
          <Button variant="outline" tone="neutral">
            {align}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/** `arrow` adds a small arrow that points at the control. */
export const WithArrow: Story = {
  args: { arrow: true, defaultOpen: true },
};

/** `delay={0}` shows it at once. */
export const WithoutADelay: Story = {
  args: { delay: 0 },
};

/** `asLabel` makes the tip the control's name, for a button with only an icon. */
export const AsTheControlsName: Story = {
  args: {
    asLabel: true,
    content: "Archive pattern",
    children: (
      <IconButton label="Archive pattern" variant="ghost" tone="neutral">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="20" height="5" x="2" y="3" rx="1" />
          <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
          <path d="M10 12h4" />
        </svg>
      </IconButton>
    ),
  },
};

/** A control that fills its share of a row needs `wrapperClassName="flex-1"` on the Tooltip as well. */
export const FillingAFlexRow: Story = {
  render: (args) => (
    <div className="flex w-full max-w-2xl gap-4">
      <Tooltip {...args} wrapperClassName="flex-1">
        <Button variant="outline" fullWidth>
          Tooltipped
        </Button>
      </Tooltip>
      <div className="flex-1">
        <Button variant="outline" fullWidth>
          Untooltipped
        </Button>
      </div>
    </div>
  ),
  parameters: { layout: "padded" },
};

/** `disabled` stops the tip showing, such as while the control's own words say enough. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `className` styles the tip, here with a gradient, and `wrapperClassName` the box around the control. */
export const CustomClasses: Story = {
  args: {
    defaultOpen: true,
    className:
      "rounded-full bg-linear-to-r from-violet-700 to-fuchsia-700 px-4 text-white",
    wrapperClassName:
      "rounded-2xl bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-3",
  },
};

/** It describes the control, so a screen reader reads the name and then the tip. */
export const NamesReadTheTipAfterTheControl: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Pending" });
    trigger.focus();
    const tip = await canvas.findByRole("tooltip");
    await expect(trigger).toHaveAttribute("aria-describedby", tip.id);
    await expect(trigger).toHaveAccessibleDescription(
      "Orders you have not shipped yet",
    );
  },
};

/**
 * The tip is wired while it is shut too: a control whose only name is the tip is never
 * nameless, and a described control reads its description in browse mode (4.1.2).
 */
export const NamesReadTheTipWhileItIsShut: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <Tooltip {...args} />
      <Tooltip {...args} asLabel content="Archive pattern">
        <button type="button" className="rounded-md p-2">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="size-5"
            aria-hidden="true"
          >
            <rect width="20" height="5" x="2" y="3" rx="1" />
            <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
          </svg>
        </button>
      </Tooltip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("tooltip")).toBeNull();
    await expect(
      canvas.getByRole("button", { name: "Pending" }),
    ).toHaveAccessibleDescription("Orders you have not shipped yet");
    await expect(
      canvas.getByRole("button", { name: "Archive pattern" }),
    ).toBeInTheDocument();
  },
};

/** When the control has focus, it takes its name from the tip. */
export const NamesTheControlByItsTip: Story = {
  ...AsTheControlsName,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Archive pattern" });
    trigger.focus();
    /* Asserted through the wiring rather than by role: once the tip IS the
		   control's name, it stops being exposed as a node of its own. */
    await waitFor(() => expect(trigger).toHaveAttribute("aria-labelledby"));
    const tip = document.getElementById(
      trigger.getAttribute("aria-labelledby") as string,
    );
    await expect(tip).toHaveTextContent("Archive pattern");
  },
};

/** `onOpenChange` reports the tip opening on focus and closing on blur. */
export const ActionsReportOpenAndClose: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onOpenChange: fn() },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button", {
      name: "Pending",
    });
    button.focus();
    await waitFor(() => expect(args.onOpenChange).toHaveBeenCalledWith(true));
    button.blur();
    await waitFor(() => expect(args.onOpenChange).toHaveBeenCalledWith(false));
  },
};

/**
 * Tooltip's `onClick` runs after the child's own, and not at all when the child's
 * calls `preventDefault()`, so a trigger can keep a wrapping Popover or Menu shut.
 */
export const ActionsTheControlCanStopTheClick: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onClick: fn() },
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <Tooltip {...args} />
      <Tooltip {...args} content="Not open yet">
        <Button
          variant="outline"
          tone="neutral"
          onClick={(event) => event.preventDefault()}
        >
          Closed stall
        </Button>
      </Tooltip>
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Closed stall" }));
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Pending" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

/**
 * The pointer can move from the trigger onto the tip without it closing, so a reader
 * can hover the text to read it. WCAG 1.4.13 asks for hoverable content.
 */
export const ActionsHoveringTheTipKeepsItOpen: Story = {
  tags: ["behavior", "!autodocs"],
  args: { delay: 0 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Pending" });
    await userEvent.hover(trigger);
    const tip = await canvas.findByRole("tooltip");
    await waitFor(() => expect(tip).toBeVisible());
    await userEvent.unhover(trigger);
    await userEvent.hover(tip);
    /* Past the grace period: the tip is still there because the pointer is on it. */
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(canvas.getByRole("tooltip")).toBeVisible();
  },
};

/** A tap focuses the control but shows no tip, since touch has no hover to end it. */
export const ActionsTouchShowsNoTip: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Pending" });
    await userEvent.pointer({ keys: "[TouchA]", target: button });
    await new Promise((resolve) => setTimeout(resolve, 600));
    await expect(canvas.queryByRole("tooltip")).toBeNull();
    /* The window losing and regaining focus blurs and refocuses the tapped control in
       place; that's still the tap, so no tip. */
    if (document.activeElement !== button) button.focus();
    await expect(canvas.queryByRole("tooltip")).toBeNull();
    fireEvent.focusOut(button);
    fireEvent.focusIn(button);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(canvas.queryByRole("tooltip")).toBeNull();
    /* The keyboard still gets it. */
    button.blur();
    await userEvent.tab();
    await waitFor(async () =>
      expect(await canvas.findByRole("tooltip")).toBeVisible(),
    );
  },
};

/**
 * Escape dismisses it without moving the pointer, so a tip covering the text under it
 * can be cleared. WCAG 1.4.13 requires this of any hover-triggered content.
 */
export const KeyboardEscapeCloses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Pending" });
    trigger.focus();
    await waitFor(async () =>
      expect(await canvas.findByRole("tooltip")).toBeVisible(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("tooltip")).toBeNull());
  },
};

/** Focus shows it at once: a reader who tabbed here has already asked for it. */
export const FocusShowsItAtOnce: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Pending" }).focus();
    /* findBy, not getBy: showing it is a state change, so the query has to wait. */
    await waitFor(async () =>
      expect(await canvas.findByRole("tooltip")).toBeVisible(),
    );
  },
};

/** A disabled tip never shows, even on focus; an enabled one does. */
export const StatesDisabledNeverShows: Story = {
  tags: ["behavior", "!autodocs"],
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Pending" }).focus();
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(canvas.queryByRole("tooltip")).toBeNull();
  },
};

/** Forced colors drop the tip's fill, so a border keeps its edge there. */
export const StatesEdgeShowsInForcedColors: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Pending" }).focus();
    const tip = await canvas.findByRole("tooltip");
    const isForced = matchMedia("(forced-colors: active)").matches;
    await expect(getComputedStyle(tip).borderTopWidth).toBe(
      isForced ? "1px" : "0px",
    );
  },
};

/** The arrow sticks out of the tip toward the button and lines up with its middle. */
export const LayoutArrowPointsAtTheControl: Story = {
  ...WithArrow,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const tip = await within(canvasElement).findByRole("tooltip");
    const arrow = tip.querySelector('[data-slot="tooltip-arrow"]');
    if (!arrow) throw new Error("no arrow");
    /* It sticks out of the tip, so a tip that clips what overflows would hide it. */
    await expect(getComputedStyle(tip).overflowY).toBe("visible");
    /* Forced colors draws no arrow. */
    if (!matchMedia("(forced-colors: active)").matches)
      await waitFor(() => {
        const box = tip.getBoundingClientRect();
        const point = arrow.getBoundingClientRect();
        expect(point.bottom > box.bottom || point.top < box.top).toBe(true);
        /* It points at the button, wherever along the edge that is. */
        const button = within(canvasElement)
          .getByRole("button", { name: "Pending" })
          .getBoundingClientRect();
        expect(
          Math.abs(point.left + point.right - button.left - button.right) / 2,
        ).toBeLessThan(2);
      });
  },
};

/** A button with a tooltip is as wide as the one beside it without. */
export const LayoutFillsItsShareOfARow: Story = {
  ...FillingAFlexRow,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const width = (name: string) =>
      canvas.getByRole("button", { name }).getBoundingClientRect().width;
    await expect(width("Tooltipped")).toBeCloseTo(width("Untooltipped"), 0);
  },
};

/** A `ref` reaches the tip, not the control, so an app can measure it. */
export const LayoutRefReachesTheTip: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    defaultOpen: true,
    ref: (node) => node?.setAttribute("data-ref", "tip"),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("tooltip")).toHaveAttribute(
      "data-ref",
      "tip",
    );
    await expect(canvas.getByRole("button")).not.toHaveAttribute("data-ref");
  },
};

/**
 * In right-to-left a start-aligned tip meets its trigger's right edge, and `side="end"`
 * opens to the trigger's left.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: (args) => (
    <div style={{ display: "flex", gap: "8rem", padding: "0 20rem" }}>
      <Tooltip
        {...args}
        side="bottom"
        align="start"
        content="Below, from the start"
      >
        <Button variant="outline" tone="neutral">
          Below
        </Button>
      </Tooltip>
      <Tooltip {...args} side="end" content="Toward the end">
        <Button variant="outline" tone="neutral">
          Toward the end
        </Button>
      </Tooltip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const below = canvas.getByRole("button", { name: "Below" });
    below.focus();
    const belowTip = await canvas.findByRole("tooltip");
    await waitFor(() =>
      expect(
        Math.abs(
          belowTip.getBoundingClientRect().right -
            below.getBoundingClientRect().right,
        ),
      ).toBeLessThan(1),
    );
    const end = canvas.getByRole("button", { name: "Toward the end" });
    end.focus();
    await waitFor(() =>
      expect(canvas.getByRole("tooltip")).toHaveTextContent("Toward the end"),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("tooltip").getBoundingClientRect().right,
      ).toBeLessThanOrEqual(end.getBoundingClientRect().left),
    );
  },
};
