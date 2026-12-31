import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import {
  TABS_ACTIVATIONS,
  TABS_ORIENTATIONS,
  TABS_VARIANTS,
  Tabs,
  type TabsItem,
} from "@/ui/composites/tabs";
import { SIZES } from "@/lib/utils/scales";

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

/* One icon per item: four squares, a pulse and two sliders. */
const ICON_PATHS: Record<string, string> = {
  overview: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  activity: "M3 12h4l3-8 4 16 3-8h4",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M13 5v4M7 15v4",
};

const ICON_ITEMS: TabsItem[] = ITEMS.map((item) => ({
  ...item,
  icon: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICON_PATHS[item.value]} />
    </svg>
  ),
}));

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
    label: "Pattern sections",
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

/** Panels that share one place, with a tab to show each. */
export const Default: Story = {};

/** Each look: a line under the open tab, or the open tab raised in a tinted tray. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {TABS_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <Tabs
            {...args}
            variant={variant}
            label={`Pattern sections, ${variant}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** Each size sets the tabs' padding and text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <Tabs {...args} size={size} label={`Pattern sections, ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** Tabs in a column beside the panel, for a list too long for one row. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** `fullWidth` shares the row evenly between the tabs. */
export const FullWidth: Story = {
  args: { fullWidth: true },
};

/** An icon before each tab's label, sized with the tab. */
export const WithIcons: Story = {
  args: { items: ICON_ITEMS },
};

/** A count or a status after a tab's label. */
export const WithBadges: Story = {
  args: { items: BADGED_ITEMS },
};

/** `actions` puts your own controls at the end of the row. */
export const WithActions: Story = {
  args: { actions: ACTIONS },
};

/** More tabs than fit scroll sideways and stay on one line. */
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

/** The row of tabs stays in view while a long panel scrolls under it. */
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
};

/**
 * With `activation="manual"`, the arrow keys only move between tabs, and Enter shows the
 * panel. Use it for panels that are slow to load.
 */
export const ManualActivation: Story = {
  args: { activation: "manual" },
};

/** `lazy` builds a panel only once its tab is first opened. */
export const Lazy: Story = {
  args: { lazy: true },
};

/** A tab that can't be opened now stays in the row, and the arrow keys skip it. */
export const WithADisabledTab: Story = {
  args: {
    items: ITEMS.slice(0, 3).map((item, index) =>
      index === 1 ? { ...item, disabled: true } : item,
    ),
  },
};

/** `className` styles the tabs and their panels, here as pills with a panel to match, and `listClassName` the tray the tabs sit in. */
export const CustomClasses: Story = {
  args: {
    variant: "pills",
    listClassName:
      "rounded-full bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 p-1.5",
    className:
      "**:[[role=tab]]:rounded-full **:[[role=tab]]:px-5 [&_[aria-selected=true]]:bg-linear-to-r [&_[aria-selected=true]]:from-violet-700 [&_[aria-selected=true]]:to-fuchsia-700 [&_[aria-selected=true]]:text-white *:data-[slot=tabs-panel]:mt-4 *:data-[slot=tabs-panel]:rounded-3xl *:data-[slot=tabs-panel]:bg-linear-to-r *:data-[slot=tabs-panel]:from-violet-500/10 *:data-[slot=tabs-panel]:to-fuchsia-500/10 *:data-[slot=tabs-panel]:p-6",
  },
};

/** A tablist may only own tabs, so the actions sit beside it, not inside it. */
export const NamesOnlyTheTabsAsTabs: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The badge joins the tab's name with a space, so a screen reader says "Activity 3". */
export const NamesReadTheBadge: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A value with a space still makes valid ids, so each tab and its panel stay linked. */
export const NamesLinkAPanelWhoseValueHasASpace: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A count is read after the tab's label. */
export const NamesReadACount: Story = {
  ...WithBadges,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Activity 3" })).toBeVisible();
  },
};

/**
 * The app keeps the open tab, with `value` and `onValueChange`, such as to put it in the
 * address.
 */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The first tab starts out selected. Pressing another one shows its panel. */
export const ActionsPressingATabShowsItsPanel: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const list = canvas.getByRole("tablist", { name: "Pattern sections" });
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

/** One tab stop for the list; arrows move within it and wrap at the ends. */
export const KeyboardMovesBetweenTabs: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Arrows wrap within the tabs and never land on an action; Tab reaches it next. */
export const KeyboardArrowsSkipTheActions: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A `value` that matches no tab still leaves one Tab stop, on the first enabled tab, so the list can be reached. */
export const KeyboardReachesTheTabsWhenNoneMatches: Story = {
  tags: ["behavior", "!autodocs"],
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

/** The list is announced as vertical, and the down arrow moves to the next tab. */
export const KeyboardDownMovesInAColumn: Story = {
  ...Vertical,
  tags: ["behavior", "!autodocs"],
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

/** With manual activation, the arrow keys move focus and leave the selected tab alone. Enter selects the focused one. */
export const KeyboardEnterShowsThePanel: Story = {
  ...ManualActivation,
  tags: ["behavior", "!autodocs"],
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

/** The arrow keys pass over a disabled tab, which has no hover fill. */
export const KeyboardSkipsADisabledTab: Story = {
  ...WithADisabledTab,
  tags: ["behavior", "!autodocs"],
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

/** In every variant, a tab you can pick has a hover fill, and the selected one has none. */
export const StatesHoverFillsATabYouCanPick: Story = {
  tags: ["behavior", "!autodocs"],
  render: Variants.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* Checked on the classes: a synthetic hover never matches :hover. */
    const hoverFill = /hover:\S*bg-neutral-soft/;
    for (const variant of TABS_VARIANTS) {
      const list = within(
        canvas.getByRole("tablist", { name: `Pattern sections, ${variant}` }),
      );
      await expect(
        list.getByRole("tab", { name: "Activity" }).className,
      ).toMatch(hoverFill);
      await expect(
        list.getByRole("tab", { name: "Overview" }).className,
      ).not.toMatch(hoverFill);
    }
  },
};

/** Every panel stays mounted, so `aria-controls` resolves and typing survives a switch. */
export const StatesPanelsStayMounted: Story = {
  tags: ["behavior", "!autodocs"],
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

/** A lazy panel's content renders on its first visit and stays after; one never visited isn't rendered. */
export const StatesLazyPanelAppearsOnItsFirstVisit: Story = {
  tags: ["behavior", "!autodocs"],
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

/** Your own button shows in the row of tabs. */
export const LayoutShowsYourActions: Story = {
  ...WithActions,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "New pattern" }),
    ).toBeVisible();
  },
};

/** The class you pass makes the row of tabs sticky. */
export const LayoutListSticks: Story = {
  ...StickyList,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tablist")).toHaveClass("sticky");
  },
};

/** A row that scrolls fades only at the end with more tabs past it, never on a tab in full view. */
export const LayoutFadesWhereTabsRunPast: Story = {
  ...ManyTabs,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    /* Without scroll timelines, the row has a plain edge. */
    if (!CSS.supports("animation-timeline: scroll()")) return;
    const list = within(canvasElement).getByRole("tablist");
    const fade = (end: "start" | "end") =>
      parseFloat(
        getComputedStyle(list).getPropertyValue(`--overflow-fade-${end}`),
      );
    await waitFor(() => expect(fade("end")).toBeGreaterThan(5));
    await expect(fade("start")).toBe(0);

    const isRightToLeft = getComputedStyle(list).direction === "rtl";
    list.scrollLeft = isRightToLeft ? -list.scrollWidth : list.scrollWidth;
    await waitFor(() => expect(fade("start")).toBeGreaterThan(5));
    /* Under a pixel, since a scroll position can stop a fraction short of the end. */
    await expect(fade("end")).toBeLessThan(1);
  },
};

/** In right-to-left the first tab sits at the right, and ArrowLeft moves on to the next. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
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
