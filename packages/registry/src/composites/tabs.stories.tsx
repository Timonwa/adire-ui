import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import {
  TABS_ACTIVATIONS,
  TABS_ORIENTATIONS,
  TABS_VARIANTS,
  Tabs,
  type TabsItem,
} from "@/ui/composites/tabs";
import { SIZES, TONES } from "@/lib/utils/scales";

const ITEMS: TabsItem[] = [
  {
    value: "overview",
    label: "Overview",
    content: "The stall's patterns and prices at a glance.",
  },
  {
    value: "activity",
    label: "Activity",
    content: "Who ordered which cloth, and when.",
  },
  {
    value: "settings",
    label: "Settings",
    content: "Rename the stall, manage the dyers or close it.",
  },
];

const BADGED_ITEMS: TabsItem[] = ITEMS.map((item) =>
  item.value === "activity"
    ? {
        ...item,
        badge: (
          <Badge size="xs" tone="primary">
            3
          </Badge>
        ),
      }
    : item,
);

const ACTIONS = (
  <Button size="sm" variant="outline">
    New pattern
  </Button>
);

const meta = {
  title: "Composites/Disclosure/Tabs",
  component: Tabs,
  args: {
    items: ITEMS,
    label: "Palette sections",
    tone: "primary",
    size: "md",
    orientation: "horizontal",
    activation: "automatic",
    fullWidth: false,
  },
  argTypes: {
    items: {
      control: "object",
      description:
        "The tabs, in order, each with a `value`, a `label` and its panel's `content`",
    },
    label: {
      control: "text",
      description:
        "The tab list's accessible name, saying what the tabs switch between",
    },
    defaultValue: {
      control: "text",
      description:
        "The `value` of the tab selected first, when you don't control the selection",
    },
    value: {
      control: false,
      description:
        "The selected tab's `value`, to control the selection. Pair it with `onValueChange`",
    },
    tone: {
      control: "select",
      options: [...TONES],
      description: "The color of the underline on the selected tab",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Each tab's padding, text size and icon size together",
    },
    orientation: {
      control: "inline-radio",
      options: [...TABS_ORIENTATIONS],
      description:
        "Lays the tabs out in a row, or in a column, which also sets the arrow keys that move between them",
    },
    variant: {
      control: "inline-radio",
      options: [...TABS_VARIANTS],
      description:
        "How the tabs are drawn: `line` underlines the selected one, `pills` raises it in a tinted tray",
    },
    lazy: {
      control: "boolean",
      description:
        "Renders a panel's content only once its tab is first selected, then keeps it",
    },
    activation: {
      control: "inline-radio",
      options: [...TABS_ACTIVATIONS],
      description:
        "Whether the arrow keys select the tab they reach, or only move focus",
    },
    fullWidth: {
      control: "boolean",
      description: "Spreads horizontal tabs evenly across the full width",
    },
    listClassName: {
      control: "text",
      description:
        "Classes for the tab list, such as `sticky top-0` to keep it in view",
    },
    actions: {
      control: false,
      description:
        "Controls at the end of the tab row, outside the tab list. Horizontal tabs only",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/* The arrows follow the reading order, so the key toward the end flips in right-to-left. */
const towardEnd = (element: Element) =>
  element.matches(":dir(rtl)") ? "{ArrowLeft}" : "{ArrowRight}";
const towardStart = (element: Element) =>
  element.matches(":dir(rtl)") ? "{ArrowRight}" : "{ArrowLeft}";

/**
 * Panels in one place, with a roving tabindex so the list is one tab stop and the
 * arrows move within it.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("tablist", { name: "Palette sections" });
    await expect(list).toBeVisible();
    await expect(canvas.getAllByRole("tab")).toHaveLength(3);
    await expect(canvas.getByRole("tab", { name: "Overview" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent(
      "patterns and prices at a glance",
    );

    await userEvent.click(canvas.getByRole("tab", { name: "Settings" }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent(
      "Rename the stall",
    );
  },
};

/** `manual` moves focus without selecting, for panels too slow to render on every keystroke. */
export const ManualActivation: Story = {
  args: { activation: "manual" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [first, second, third] = canvas.getAllByRole("tab");
    first?.focus();
    await userEvent.keyboard(towardEnd(first!));
    await expect(second).toHaveFocus();
    await expect(second).toHaveAttribute("aria-selected", "false");
    /* A second press moves on from the focused tab, not back to the selected one's neighbor. */
    await userEvent.keyboard(towardEnd(first!));
    await expect(third).toHaveFocus();
    await expect(first).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    await expect(third).toHaveAttribute("aria-selected", "true");
  },
};

/**
 * The caller owns the selected tab, for a choice that has to live in the URL or in
 * state above.
 */
export const Controlled: Story = {
  args: { onValueChange: fn() },
  render: function Render(args) {
    const [value, setValue] = useState("activity");
    return (
      <Tabs
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          args.onValueChange?.(next);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "Settings" }));
    await expect(args.onValueChange).toHaveBeenCalledWith("settings");
  },
};

/** A column of tabs, for a long list that would wrap horizontally. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("tablist");
    await expect(list).toHaveAttribute("aria-orientation", "vertical");
    const [first, second] = canvas.getAllByRole("tab");
    first?.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(second).toHaveFocus();
  },
};

/** A tab that cannot be opened stays visible and is skipped by the arrow keys. */
export const WithDisabledTab: Story = {
  args: {
    items: ITEMS.slice(0, 3).map((item, index) =>
      index === 1 ? { ...item, disabled: true } : item,
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Activity" })).toBeDisabled();
    /* Arrows skip it rather than landing on a dead stop. */
    const overview = canvas.getByRole("tab", { name: "Overview" });
    overview.focus();
    await userEvent.keyboard(towardEnd(overview));
    await expect(canvas.getByRole("tab", { name: "Settings" })).toHaveFocus();

    /* No hover fill, which would make it look clickable. Checked on the classes:
		   a synthetic hover never matches :hover, so the painted color proves nothing. */
    await expect(
      canvas.getByRole("tab", { name: "Activity" }).className,
    ).not.toMatch(/(^|\s)hover:(?!not-disabled:not-aria-disabled:)/);
  },
};

/** The tabs share the container's width evenly. */
export const FullWidth: Story = {
  args: { fullWidth: true },
};

/** A long list scrolls rather than wrapping, so the row stays one line. */
export const ManyTabs: Story = {
  args: {
    label: "Stall report",
    items: [
      "Patterns",
      "Cloths",
      "Dyers",
      "Orders",
      "Prices",
      "Reviews",
      "Deliveries",
    ].map((name) => ({
      value: name.toLowerCase(),
      label: name,
      content: `${name} panel.`,
    })),
  },
  render: (args) => (
    <div style={{ maxWidth: "26rem" }}>
      <Tabs {...args} />
    </div>
  ),
};

/** The list stays pinned while long panels scroll under it. */
export const StickyList: Story = {
  args: {
    listClassName: "sticky top-0 z-10 bg-bg",
    items: ITEMS.map((item) => ({
      ...item,
      content: (
        <div style={{ display: "grid", gap: "1rem", paddingTop: "1rem" }}>
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i}>{item.content}</p>
          ))}
        </div>
      ),
    })),
  },
  render: (args) => (
    <div style={{ maxHeight: "16rem", overflowY: "auto" }}>
      <Tabs {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tablist")).toHaveClass("sticky");
  },
};

/** The color family of the selected tab and its indicator. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {TONES.map((tone) => (
        <Tabs {...args} key={tone} tone={tone} label={`${tone} tabs`} />
      ))}
    </div>
  ),
};

/** Tab padding and text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <Tabs {...args} key={size} size={size} label={`${size} tabs`} />
      ))}
    </div>
  ),
};

/** A count or status after a tab's label, read as part of the tab's name. */
export const WithBadges: Story = {
  args: { items: BADGED_ITEMS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Activity 3" })).toBeVisible();
  },
};

/**
 * Controls at the end of the tab row, sharing its rule behind a divider. Vertical
 * tabs ignore them.
 */
export const WithActions: Story = {
  args: { actions: ACTIONS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "New pattern" }),
    ).toBeVisible();
  },
};

/** The `pills` look: the selected tab raised in a tinted tray. */
export const Pills: Story = {
  args: { variant: "pills" },
};

/** Panels render their content only once their tab is first selected, for panels slow to build. */
export const Lazy: Story = {
  args: { lazy: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Every panel stays mounted, so `aria-controls` resolves and typing survives a switch. */
export const PanelsStayMounted: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tab = canvas.getByRole("tab", { name: "Overview" });
    const panelId = tab.getAttribute("aria-controls");
    await expect(panelId).toBeTruthy();
    await expect(document.getElementById(panelId as string)).toBeTruthy();

    await userEvent.click(canvas.getByRole("tab", { name: "Activity" }));
    /* Only one panel is exposed at a time, but all three are in the DOM. */
    await expect(canvas.getAllByRole("tabpanel")).toHaveLength(1);
    await expect(document.getElementById(panelId as string)).toBeTruthy();
  },
};

/** One tab stop for the list; arrows move within it and wrap at the ends. */
export const KeyboardNavigation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [first, second, third] = canvas.getAllByRole("tab");
    await expect(first).toHaveAttribute("tabindex", "0");
    await expect(second).toHaveAttribute("tabindex", "-1");

    first?.focus();
    await userEvent.keyboard(towardEnd(first!));
    await expect(second).toHaveFocus();
    await expect(second).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{End}");
    await expect(third).toHaveFocus();
    await userEvent.keyboard(towardEnd(first!));
    await expect(first).toHaveFocus();
  },
};

/** A tablist may only own tabs, so the actions sit beside it, not inside it. */
export const ActionsSitOutsideTheTablist: Story = {
  args: { actions: ACTIONS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const action = canvas.getByRole("button", { name: "New pattern" });
    const list = canvas.getByRole("tablist");
    await expect(list).not.toContainElement(action);
    await expect(within(list).queryAllByRole("button")).toHaveLength(0);
    await expect(within(list).getAllByRole("tab")).toHaveLength(3);
  },
};

/** Arrows wrap within the tabs and never land on an action; Tab reaches it next. */
export const ArrowsSkipTheActions: Story = {
  args: { actions: ACTIONS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const action = canvas.getByRole("button", { name: "New pattern" });
    const [first, , third] = canvas.getAllByRole("tab");

    /* Arrows move from the selected tab, so start at the first and jump to the end. */
    first?.focus();
    await userEvent.keyboard("{End}");
    await expect(third).toHaveFocus();
    await userEvent.keyboard(towardEnd(first!));
    await expect(first).toHaveFocus();
    await userEvent.keyboard(towardStart(first!));
    await expect(third).toHaveFocus();
    await expect(action).not.toHaveFocus();

    /* One tab stop for the list, then the actions. */
    await userEvent.tab();
    await expect(action).toHaveFocus();
  },
};

/** The badge joins the tab's name with a space, so a screen reader says "Activity 3". */
export const BadgeIsReadWithTheName: Story = {
  args: { items: BADGED_ITEMS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tab = canvas.getByRole("tab", { name: "Activity 3" });
    await expect(tab).toHaveAccessibleName("Activity 3");
    /* The panel takes its name from the tab, badge included. */
    await userEvent.click(tab);
    await expect(canvas.getByRole("tabpanel")).toHaveAccessibleName(
      "Activity 3",
    );
  },
};

/** A `value` that matches no tab still leaves one Tab stop, on the first enabled tab, so the list can be reached. */
export const TabStopFallsBackToTheFirst: Story = {
  args: { value: "missing", onValueChange: fn() },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("tab", { name: "Overview" })).toHaveFocus();
    const stops = canvas
      .getAllByRole("tab")
      .filter((tab) => tab.getAttribute("tabindex") === "0");
    await expect(stops).toHaveLength(1);
  },
};

/** A value with a space still makes valid ids, so each tab and its panel stay linked. */
export const IdsSurviveSpaces: Story = {
  args: {
    items: [
      {
        value: "night market",
        label: "Night market",
        content: "Open until ten.",
      },
      { value: "day market", label: "Day market", content: "Open from six." },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tab = canvas.getByRole("tab", { name: "Night market" });
    await expect(tab.id).not.toMatch(/\s/);
    await expect(
      canvas.getByRole("tabpanel", { name: "Night market" }),
    ).toBeVisible();
  },
};

/** A lazy panel's content renders on its first visit and stays after; one never visited isn't rendered. */
export const LazyPanelsRenderOnFirstVisit: Story = {
  args: { lazy: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.queryByText("Who ordered which cloth, and when."),
    ).toBeNull();
    await userEvent.click(canvas.getByRole("tab", { name: "Activity" }));
    await expect(
      canvas.getByText("Who ordered which cloth, and when."),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("tab", { name: "Overview" }));
    /* Kept, hidden, once seen. */
    await expect(
      canvas.getByText("Who ordered which cloth, and when."),
    ).not.toBeVisible();
    await expect(
      canvas.queryByText("Rename the stall, manage the dyers or close it."),
    ).toBeNull();
  },
};

/** In right-to-left the first tab sits at the right, and ArrowLeft moves on to the next. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const [first, second, third] = canvas.getAllByRole("tab");
    const left = (element?: HTMLElement) =>
      element!.getBoundingClientRect().left;
    await expect(left(first)).toBeGreaterThan(left(second));
    await expect(left(second)).toBeGreaterThan(left(third));

    first?.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(second).toHaveFocus();
    await expect(second).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowRight}");
    await expect(first).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(third).toHaveFocus();
  },
};
