import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { IconButton } from "@/ui/base/icon-button";
import { Button } from "@/ui/base/button";
import { Tooltip } from "@/ui/components/tooltip";
import { SIZES } from "@/lib/utils/scales";
import { ANCHOR_ALIGNS, ANCHOR_SIDES } from "@/ui/components/overlay-shared";

const meta = {
  title: "Components/Overlay/Tooltip",
  component: Tooltip,
  args: {
    content: "Orders you have not shipped yet",
    side: "top",
    align: "center",
    size: "md",
    delay: 400,
    children: (
      <Button variant="outline" tone="neutral">
        Pending
      </Button>
    ),
  },
  argTypes: {
    content: { control: "text" },
    children: { control: false, description: "The element it describes" },
    side: {
      control: "inline-radio",
      options: [...ANCHOR_SIDES],
    },
    align: { control: "inline-radio", options: [...ANCHOR_ALIGNS] },
    size: {
      control: "select",
      options: [...SIZES],
    },
    delay: {
      control: "number",
      description: "Hover delay in ms; focus ignores it",
    },
    asLabel: {
      control: "boolean",
      description: "Names the control instead of describing it",
    },
    className: {
      control: "text",
      description:
        "Classes for the anchor — `flex-1` or `w-full` where the child must fill a flex row",
    },
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A short description of the control it is attached to, on hover and on focus. */
export const Default: Story = {};

/**
 * In a flex row the anchor hugs its child, so a `w-full` child collapses to its
 * content. `className="flex-1"` lets the anchor take its share, as the plain wrapper
 * beside it does. A grid track needs none of this — it stretches the anchor already.
 */
export const FillingAFlexRow: Story = {
  render: (args) => (
    <div className="flex w-full max-w-2xl gap-4">
      <Tooltip {...args} className="flex-1">
        <button
          type="button"
          className="w-full rounded-md border border-border p-4"
        >
          Tooltipped
        </button>
      </Tooltip>
      <div className="flex-1">
        <button
          type="button"
          className="w-full rounded-md border border-border p-4"
        >
          Untooltipped
        </button>
      </div>
    </div>
  ),
  parameters: { layout: "padded" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const width = (name: string) =>
      canvas.getByRole("button", { name }).getBoundingClientRect().width;
    await expect(width("Tooltipped")).toBeCloseTo(width("Untooltipped"), 0);
  },
};

/**
 * Which edge it prefers. It still flips to the opposite side when there is no room, so
 * a tip near the viewport edge stays on screen.
 */
export const Sides: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "2rem" }}>
      {ANCHOR_SIDES.map((side) => (
        <Tooltip {...args} key={side} side={side} content={`Shown at ${side}`}>
          <Button variant="outline" tone="neutral">
            {side}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/**
 * Where it sits along its edge. Spread across the row, since against one centred trigger
 * the three alignments land in nearly the same place.
 */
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
        <Tooltip
          {...args}
          key={align}
          align={align}
          content={`Aligned ${align}`}
        >
          <Button variant="outline" tone="neutral">
            {align}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/** The tip's text and padding. Match the control it describes rather than the page. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <Tooltip {...args} key={size} size={size} content={`Size ${size}`}>
          <Button variant="outline" tone="neutral" size={size}>
            {size}
          </Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/** No delay, for a control whose meaning is not obvious at a glance. */
export const NoDelay: Story = {
  args: { delay: 0 },
};

/**
 * `asLabel` names an icon-only control rather than describing it — for the case
 * where the tip is the only name there is.
 */
export const AsTheControlsName: Story = {
  args: {
    asLabel: true,
    content: "Archive palette",
    children: (
      <IconButton label="Archive palette" variant="ghost" tone="neutral">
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Archive palette" });
    trigger.focus();
    /* Asserted through the wiring rather than by role: once the tip IS the
		   control's name, it stops being exposed as a node of its own. */
    await waitFor(() => expect(trigger).toHaveAttribute("aria-labelledby"));
    const tip = document.getElementById(
      trigger.getAttribute("aria-labelledby") as string,
    );
    await expect(tip).toHaveTextContent("Archive palette");
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Focus shows it at once — a reader who tabbed here has already asked for it. */
export const FocusShowsItImmediately: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Pending" }).focus();
    /* findBy, not getBy: showing it is a state change, so the query has to wait. */
    await waitFor(async () =>
      expect(await canvas.findByRole("tooltip")).toBeVisible(),
    );
  },
};

/** It describes the control, so a screen reader reads the name and then the tip. */
export const DescribesTheControl: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Pending" });
    trigger.focus();
    const tip = await canvas.findByRole("tooltip");
    await expect(trigger).toHaveAttribute("aria-describedby", tip.id);
  },
};

/**
 * Escape dismisses it without moving the pointer, so a tip covering the text under it
 * can be cleared. WCAG 1.4.13 requires this of any hover-triggered content.
 */
export const KeyboardEscapeDismisses: Story = {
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

/**
 * The pointer can move from the trigger onto the tip without it closing, so a reader
 * can hover the text to read it. WCAG 1.4.13 asks for hoverable content.
 */
export const HoveringTheTipKeepsItOpen: Story = {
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
