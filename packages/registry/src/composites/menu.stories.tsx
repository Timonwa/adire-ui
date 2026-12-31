import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import {
  Menu,
  MENU_ITEM_TONES,
  MENU_RADII,
  type MenuItem,
} from "@/ui/composites/menu";
import { SIZES } from "@/lib/utils/scales";
import {
  ANCHOR_ALIGNS,
  ANCHOR_SIDES,
  type AnchorAlign,
  type AnchorSide,
} from "@/lib/utils/anchor";

const ITEMS: MenuItem[] = [
  { id: "edit", label: "Edit pattern", onSelect: fn() },
  { id: "duplicate", label: "Duplicate", onSelect: fn() },
  { id: "archive", label: "Archive", onSelect: fn() },
  { id: "delete", label: "Delete pattern", onSelect: fn() },
];

/* One icon per action: a pencil, two sheets, an archive box and a bin. */
const ICON_PATHS: Record<string, string> = {
  edit: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z",
  duplicate: "M9 9h11v11H9zM5 15H4V4h11v1",
  archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
  delete: "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5",
};

const SHARE_ITEMS: MenuItem[] = [
  { id: "edit", label: "Edit pattern", onSelect: fn() },
  {
    id: "share",
    label: "Share",
    items: [
      { id: "link", label: "Copy link", onSelect: fn() },
      { id: "email", label: "Email", onSelect: fn() },
      { id: "dyers", label: "Send to dyers", disabled: true },
    ],
  },
  { id: "delete", label: "Delete pattern", onSelect: fn() },
];

const meta = {
  title: "Composites/Overlay/Menu",
  component: Menu,
  args: {
    items: ITEMS,
    label: "Pattern actions",
    onOpenChange: fn(),
    trigger: <Button>Actions</Button>,
  },
  argTypes: {
    trigger: {
      control: false,
      description:
        "The control that opens the menu, such as a Button, wired with `aria-haspopup`, `aria-expanded` and a click that toggles",
    },
    items: {
      control: false,
      description:
        "The items, in order: each an action to run with `onSelect` or a page to open with `href`",
    },
    open: {
      control: false,
      description: "Whether the menu is open, kept in your state",
    },
    onOpenChange: {
      control: false,
      description:
        "Called with the new open state on a trigger click, or `false` when an item runs or the menu is dismissed",
    },
    defaultOpen: {
      control: "boolean",
      description:
        "Whether the menu is open at first, when `open` isn't passed",
    },
    onSelect: {
      control: false,
      description:
        "Called with the item the reader chose, for one handler for the whole menu",
    },
    closeOnSelect: {
      control: "boolean",
      description:
        "Whether choosing an action closes the menu; an item's own `closeOnSelect` wins",
    },
    label: {
      control: "text",
      description:
        "The menu's accessible name: what this set of actions is for",
    },
    side: {
      control: "inline-radio",
      options: [...ANCHOR_SIDES],
      description:
        "The edge of the trigger the menu opens from; it flips when there's no room",
    },
    align: {
      control: "inline-radio",
      options: [...ANCHOR_ALIGNS],
      description: "Where the menu sits along that edge",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The items' padding, the text size and the panel's width together",
    },
    radius: {
      control: "select",
      options: [...MENU_RADII],
      description: "The panel's corners",
    },
  },
  parameters: { layout: "centered" },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

/* Module-level so the story can check the very spy it handed the trigger. */
const onTriggerClick = fn();

const onUnpublish = fn();

/** A button that opens a list of actions. */
export const Default: Story = {};

/** Each size sets the items' padding, their text and the panel's width together. */
export const Sizes: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState<string>();
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
        {SIZES.map((size) => (
          <Menu
            {...args}
            key={size}
            size={size}
            label={`Order actions at ${size}`}
            open={open === size}
            onOpenChange={(next) => setOpen(next ? size : undefined)}
            trigger={
              <Button variant="outline" tone="neutral" size={size}>
                {size}
              </Button>
            }
          />
        ))}
      </div>
    );
  },
};

/** The corners of the panel, from square to round. */
export const Radii: Story = {
  render: function Render(args) {
    const [openRadius, setOpenRadius] = useState<
      (typeof MENU_RADII)[number] | null
    >(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        {MENU_RADII.map((radius) => (
          <Menu
            {...args}
            key={radius}
            radius={radius}
            label={`Actions at ${radius}`}
            open={openRadius === radius}
            onOpenChange={(next) => setOpenRadius(next ? radius : null)}
            trigger={
              <Button variant="outline" tone="neutral">
                {radius}
              </Button>
            }
          />
        ))}
      </div>
    );
  },
};

/** Each side it can open from. With no room there, it opens on the opposite side. */
export const Sides: Story = {
  render: function Render(args) {
    const [openSide, setOpenSide] = useState<AnchorSide | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        {ANCHOR_SIDES.map((side) => (
          <Menu
            {...args}
            key={side}
            side={side}
            label={`Actions to the ${side}`}
            open={openSide === side}
            onOpenChange={(next) => setOpenSide(next ? side : null)}
            trigger={
              <Button variant="outline" tone="neutral">
                {side}
              </Button>
            }
          />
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
          <Menu
            {...args}
            key={align}
            align={align}
            label={`Actions aligned ${align}`}
            open={openAlign === align}
            onOpenChange={(next) => setOpenAlign(next ? align : null)}
            trigger={
              <Button variant="outline" tone="neutral">
                {align}
              </Button>
            }
          />
        ))}
      </div>
    );
  },
};

/**
 * An icon and a shortcut for each action. The menu shows the shortcut; your app has to
 * listen for it.
 */
export const WithIconsAndShortcuts: Story = {
  args: {
    items: ITEMS.map((action, index) => ({
      ...action,
      shortcut: ["E", "D", "A"][index],
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-[1em] shrink-0"
        >
          <path d={ICON_PATHS[action.id]} />
        </svg>
      ),
    })),
  },
};

/** A second line under an item's label, and its shortcut drawn as a key. */
export const WithDescriptions: Story = {
  args: {
    defaultOpen: true,
    open: undefined,
    items: [
      {
        id: "duplicate",
        label: "Duplicate",
        description: "A copy with the same colors",
        shortcut: "⌘D",
      },
      {
        id: "archive",
        label: "Archive",
        description: "Hidden from the market, kept for you",
      },
    ],
  },
};

/** A line above an item sets it apart from the ones before. */
export const WithASeparator: Story = {
  args: {
    items: [
      { id: "edit", label: "Edit pattern", onSelect: fn() },
      { id: "duplicate", label: "Duplicate", onSelect: fn() },
      {
        id: "archive",
        label: "Archive",
        separatorBefore: true,
        onSelect: fn(),
      },
    ],
  },
};

/** Items with the same `groupLabel` form a group under that heading. */
export const WithAGroupLabel: Story = {
  args: {
    items: [
      { id: "edit", label: "Edit pattern", onSelect: fn() },
      {
        id: "indigo",
        label: "Indigo",
        groupLabel: "Dye the cloth in",
        separatorBefore: true,
        onSelect: fn(),
      },
      {
        id: "kola",
        label: "Kola nut",
        groupLabel: "Dye the cloth in",
        onSelect: fn(),
      },
    ],
  },
};

/** An item with `href` is a real link, so it can be opened in a new tab. */
export const WithALink: Story = {
  args: {
    items: [
      { id: "view", label: "View pattern", href: "#/patterns/indigo-wax" },
      { id: "edit", label: "Edit pattern", onSelect: fn() },
    ],
  },
};

/** An item's `tone` colors its text: `danger` for what can't be undone, `success` for what confirms something. */
export const ItemTones: Story = {
  args: {
    items: MENU_ITEM_TONES.map((tone) => ({
      id: tone,
      label: tone,
      tone,
      onSelect: fn(),
    })),
  },
};

/** Checkbox items toggle a setting, and radio items pick one of a group; both keep the menu open. */
export const CheckboxAndRadioItems: Story = {
  render: function Render() {
    const [showDyed, setShowDyed] = useState(true);
    const [sort, setSort] = useState("newest");
    return (
      <Menu
        label="View options"
        defaultOpen
        trigger={
          <Button variant="outline" tone="neutral">
            View
          </Button>
        }
        items={[
          {
            id: "dyed",
            label: "Show dyed cloths",
            type: "checkbox",
            checked: showDyed,
            onSelect: () => setShowDyed(!showDyed),
          },
          {
            id: "newest",
            label: "Newest first",
            type: "radio",
            checked: sort === "newest",
            groupLabel: "Sort",
            separatorBefore: true,
            onSelect: () => setSort("newest"),
          },
          {
            id: "price",
            label: "Price",
            type: "radio",
            checked: sort === "price",
            groupLabel: "Sort",
            onSelect: () => setSort("price"),
          },
        ]}
      />
    );
  },
};

/** An item with `items` opens a submenu beside it, marked with an arrow. */
export const WithASubmenu: Story = {
  args: { items: SHARE_ITEMS },
};

/** An action that can't run now stays in the list, so the reader knows it exists. */
export const WithADisabledAction: Story = {
  args: {
    items: [
      { id: "edit", label: "Edit pattern", onSelect: fn() },
      { id: "unpublish", label: "Unpublish", disabled: true },
      { id: "archive", label: "Archive", onSelect: fn() },
    ],
  },
};

/** `closeOnSelect={false}` keeps the menu open after a choice, so the reader can make another. */
export const StaysOpenAfterAChoice: Story = {
  args: { closeOnSelect: false },
};

/** `className` styles the panel, here with your brand's gradient and rounder corners. Open it to see. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-3xl border-violet-500 bg-linear-to-br from-violet-100 to-fuchsia-100 dark:from-violet-950 dark:to-fuchsia-950 p-2",
  },
};

/** The line is announced as a separator and isn't counted as an action. */
export const NamesSeparatorIsNotAnAction: Story = {
  ...WithASeparator,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const menu = await canvas.findByRole("menu");
    /* A separator, and it is not announced as one of the actions. */
    await expect(within(menu).getByRole("separator")).toBeInTheDocument();
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(3);
  },
};

/** The heading names its group of items and isn't counted as an action. */
export const NamesTheGroupByItsLabel: Story = {
  ...WithAGroupLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const menu = await canvas.findByRole("menu");
    const group = within(menu).getByRole("group", { name: "Dye the cloth in" });
    await expect(within(group).getAllByRole("menuitem")).toHaveLength(2);
    /* The heading is not one of the actions. */
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(3);
    await expect(
      within(menu).queryByRole("menuitem", { name: /Dye the cloth in/ }),
    ).toBeNull();
  },
};

/** An item with an address is a menu item that carries the link. */
export const NamesALinkWithItsAddress: Story = {
  ...WithALink,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const item = await canvas.findByRole("menuitem", { name: "View pattern" });
    await expect(item).toHaveAttribute("href", "#/patterns/indigo-wax");
  },
};

/** A click runs the item's action and closes the menu. */
export const ActionsRunAndClose: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    items: [
      { id: "edit", label: "Edit pattern", onSelect: fn() },
      { id: "duplicate", label: "Duplicate", onSelect: fn() },
    ],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    await userEvent.click(
      await canvas.findByRole("menuitem", { name: "Duplicate" }),
    );
    await expect(args.items[1]?.onSelect).toHaveBeenCalledOnce();
    await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
  },
};

/** The menu's `onSelect` hears every item chosen, with the item. */
export const ActionsTheMenuHearsEveryItem: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: undefined, onSelect: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    await userEvent.click(
      await canvas.findByRole("menuitem", { name: "Duplicate" }),
    );
    await expect(args.onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "duplicate" }),
    );
  },
};

/** The trigger keeps its own click handler: opening the menu runs beside it. */
export const ActionsTheButtonKeepsItsOwnClick: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    trigger: (
      <Button variant="outline" tone="neutral" onClick={onTriggerClick}>
        Actions
      </Button>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    onTriggerClick.mockClear();
    const trigger = canvas.getByRole("button", { name: "Actions" });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(onTriggerClick).toHaveBeenCalledOnce();
  },
};

/** A checkbox item toggles, stays open and reads as checked; an action closes the menu. */
export const ActionsCheckboxItemStaysOpen: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render() {
    const [on, setOn] = useState(false);
    return (
      <Menu
        label="View options"
        trigger={
          <Button variant="outline" tone="neutral">
            View
          </Button>
        }
        items={[
          {
            id: "dyed",
            label: "Show dyed cloths",
            type: "checkbox",
            checked: on,
            onSelect: () => setOn(!on),
          },
          { id: "reset", label: "Reset the view" },
        ]}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "View" }));
    const item = await canvas.findByRole("menuitemcheckbox", {
      name: "Show dyed cloths",
    });
    await expect(item).toHaveAttribute("aria-checked", "false");
    await userEvent.click(item);
    await expect(item).toHaveAttribute("aria-checked", "true");
    /* Waited for: the menu opened a moment ago, and WebKit can still be at the start of
       its fade-in. It stays open, which is what this checks; a closed one never shows. */
    await waitFor(() => expect(canvas.getByRole("menu")).toBeVisible());
    await expect(canvas.getByRole("button", { name: "View" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await userEvent.click(
      canvas.getByRole("menuitem", { name: "Reset the view" }),
    );
    await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
  },
};

/** The pointer opens a submenu without moving focus into it, and moving to a sibling item closes it. */
export const ActionsHoverOpensASubmenu: Story = {
  tags: ["behavior", "!autodocs"],
  args: { items: SHARE_ITEMS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const share = await canvas.findByRole("menuitem", { name: "Share" });
    await userEvent.hover(share);
    await expect(share).toHaveAttribute("aria-expanded", "true");
    /* Waits out the panel's fade-in, during which its opacity reads as hidden. */
    await waitFor(() =>
      expect(canvas.getByRole("menu", { name: "Share" })).toBeVisible(),
    );
    await expect(share).toHaveFocus();
    await userEvent.hover(
      canvas.getByRole("menuitem", { name: "Delete pattern" }),
    );
    await expect(share).toHaveAttribute("aria-expanded", "false");
  },
};

/** Escape in a submenu closes only the submenu, and choosing an item there closes the whole menu. */
export const ActionsChoosingInASubmenuClosesAll: Story = {
  tags: ["behavior", "!autodocs"],
  args: { items: SHARE_ITEMS, onSelect: fn() },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const share = await canvas.findByRole("menuitem", { name: "Share" });
    await userEvent.click(share);
    const submenu = await canvas.findByRole("menu", { name: "Share" });
    await waitFor(() =>
      expect(
        within(submenu).getByRole("menuitem", { name: "Copy link" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{Escape}");
    await expect(share).toHaveFocus();
    /* The menu may still be fading in, when its opacity is 0. */
    await waitFor(() =>
      expect(
        canvas.getByRole("menu", { name: "Pattern actions" }),
      ).toBeVisible(),
    );
    await userEvent.keyboard("{Enter}");
    await userEvent.click(
      await within(submenu).findByRole("menuitem", { name: "Email" }),
    );
    await expect(args.onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "email" }),
    );
    await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
  },
};

/** A trigger that isn't an element can't open the menu, so the console says so while you develop. */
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
        expect.stringContaining("Menu: `trigger` must be an element"),
      ),
    );
  },
};

/** Pressing the button opens a named menu with every action in it. */
export const ActionsTheButtonOpensTheMenu: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const menu = await canvas.findByRole("menu", { name: "Pattern actions" });
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(4);
  },
};

/**
 * The menu pattern moves focus onto the item, which is what separates it from a
 * select: a menu item is a control, so focus belongs where the action is.
 */
export const KeyboardMovesFocusOntoItems: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    await waitFor(async () =>
      expect(
        await canvas.findByRole("menuitem", { name: /Edit pattern/ }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvas.getByRole("menuitem", { name: /Duplicate/ }),
    ).toHaveFocus();
  },
};

/** Arrows wrap around the ends, because a list of actions is a loop. */
export const KeyboardWrapsAround: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    await canvas.findByRole("menu");
    await userEvent.keyboard("{ArrowUp}");
    await expect(
      canvas.getByRole("menuitem", { name: /Delete pattern/ }),
    ).toHaveFocus();
  },
};

/** Home and End jump to the ends. */
export const KeyboardJumpsToEnds: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    await canvas.findByRole("menu");
    await userEvent.keyboard("{End}");
    await expect(
      canvas.getByRole("menuitem", { name: /Delete pattern/ }),
    ).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(
      canvas.getByRole("menuitem", { name: /Edit pattern/ }),
    ).toHaveFocus();
  },
};

/** Typing jumps to a label. */
export const KeyboardTypingFindsAnItem: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    await canvas.findByRole("menu");
    await userEvent.keyboard("ar");
    await expect(
      canvas.getByRole("menuitem", { name: /Archive/ }),
    ).toHaveFocus();
  },
};

/** Typing the same letter again moves on to the next match, past a disabled one. */
export const KeyboardTypingAgainMovesOn: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    open: undefined,
    items: [
      { id: "dye", label: "Dye again" },
      { id: "delete", label: "Delete", disabled: true },
      { id: "duplicate", label: "Duplicate" },
      { id: "archive", label: "Archive" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const dye = await canvas.findByRole("menuitem", { name: "Dye again" });
    await waitFor(() => expect(dye).toHaveFocus());
    await userEvent.keyboard("d");
    await expect(
      canvas.getByRole("menuitem", { name: "Duplicate" }),
    ).toHaveFocus();
    await userEvent.keyboard("d");
    await expect(dye).toHaveFocus();
  },
};

/** Arrows and typing pass over a group's heading: it is text, never an item to land on. */
export const KeyboardSkipsTheGroupLabel: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    items: [
      { id: "edit", label: "Edit pattern", onSelect: fn() },
      {
        id: "indigo",
        label: "Indigo",
        groupLabel: "Dye the cloth in",
        separatorBefore: true,
        onSelect: fn(),
      },
      {
        id: "kola",
        label: "Kola nut",
        groupLabel: "Dye the cloth in",
        onSelect: fn(),
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const heading = await canvas.findByText("Dye the cloth in");
    await waitFor(() =>
      expect(
        canvas.getByRole("menuitem", { name: "Edit pattern" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvas.getByRole("menuitem", { name: "Indigo" }),
    ).toHaveFocus();
    await expect(heading).not.toHaveFocus();
    await expect(heading).not.toHaveAttribute("tabindex");
    /* Typing the heading's first letter finds no item, so focus stays put. */
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("d");
    await expect(
      canvas.getByRole("menuitem", { name: "Kola nut" }),
    ).toHaveFocus();
  },
};

/** Enter runs the focused item. */
export const KeyboardRunsAnAction: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    items: [{ id: "edit", label: "Edit pattern", onSelect: fn() }],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    await canvas.findByRole("menu");
    await userEvent.keyboard("{Enter}");
    await expect(args.items[0]?.onSelect).toHaveBeenCalled();
  },
};

/** Space runs a link item too, as the menu pattern asks, though a link has no Space of its own. */
export const KeyboardSpaceFollowsALink: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    items: [
      { id: "edit", label: "Edit pattern", onSelect: fn() },
      { id: "view", label: "View pattern", href: "#/patterns/indigo-wax" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const followed: string[] = [];
    /* Stops the navigation, so the story keeps its page, and records it. */
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      if (!link) return;
      event.preventDefault();
      followed.push(link.getAttribute("href") ?? "");
    };
    document.addEventListener("click", onClick);
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
      await canvas.findByRole("menu");
      await userEvent.keyboard("{ArrowDown}");
      await expect(
        canvas.getByRole("menuitem", { name: "View pattern" }),
      ).toHaveFocus();
      await userEvent.keyboard(" ");
      await expect(followed).toEqual(["#/patterns/indigo-wax"]);
      await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
    } finally {
      document.removeEventListener("click", onClick);
    }
  },
};

/** The right arrow opens a submenu onto its first item; the left arrow closes it and returns to its item. */
export const KeyboardArrowsOpenAndCloseASubmenu: Story = {
  tags: ["behavior", "!autodocs"],
  args: { items: SHARE_ITEMS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const share = await canvas.findByRole("menuitem", { name: "Share" });
    await expect(share).toHaveAttribute("aria-haspopup", "menu");
    await expect(share).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(
        canvas.getByRole("menuitem", { name: "Edit pattern" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}");
    await expect(share).toHaveFocus();
    /* The arrow into a submenu follows the reading direction, so it's the left one in right to left. */
    const rtl = document.documentElement.dir === "rtl";
    await userEvent.keyboard(rtl ? "{ArrowLeft}" : "{ArrowRight}");
    await expect(share).toHaveAttribute("aria-expanded", "true");
    const submenu = await canvas.findByRole("menu", { name: "Share" });
    await waitFor(() =>
      expect(
        within(submenu).getByRole("menuitem", { name: "Copy link" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard(rtl ? "{ArrowRight}" : "{ArrowLeft}");
    await expect(share).toHaveFocus();
    await expect(share).toHaveAttribute("aria-expanded", "false");
    /* The top menu stays open: only the submenu closed. */
    await expect(
      canvas.getByRole("menu", { name: "Pattern actions" }),
    ).toBeVisible();
  },
};

/** Escape closes and hands focus back to the trigger. */
export const KeyboardEscapeCloses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Actions" });
    await userEvent.click(trigger);
    await canvas.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/**
 * A disabled item takes focus in arrow order, as the menu pattern recommends, so a screen
 * reader user hears it is there; Enter and a click leave it unrun and the menu open.
 */
export const StatesDisabledItemTakesFocusButDoesNotRun: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    items: [
      { id: "edit", label: "Edit pattern", onSelect: fn() },
      {
        id: "unpublish",
        label: "Unpublish",
        disabled: true,
        onSelect: onUnpublish,
      },
      { id: "archive", label: "Archive", onSelect: fn() },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    onUnpublish.mockClear();
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    await waitFor(() =>
      expect(
        canvas.getByRole("menuitem", { name: "Edit pattern" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}");
    const unpublish = canvas.getByRole("menuitem", { name: "Unpublish" });
    await expect(unpublish).toHaveFocus();
    await expect(unpublish).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await userEvent.click(unpublish);
    await expect(onUnpublish).not.toHaveBeenCalled();
    /* Still open. Waited for: WebKit starts the menu's fade-in late, so it can sit at
       opacity 0 for a moment after opening, which reads as hidden. */
    await waitFor(() => expect(canvas.getByRole("menu")).toBeVisible());
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvas.getByRole("menuitem", { name: "Archive" }),
    ).toHaveFocus();
  },
};

/** The items' corners grow with the panel's, so the highlight under the pointer nests inside it. */
export const StatesItemCornersFollowTheRadius: Story = {
  ...Radii,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const corners: number[] = [];
    for (const radius of MENU_RADII) {
      await userEvent.click(canvas.getByRole("button", { name: radius }));
      const menu = await canvas.findByRole("menu", {
        name: `Actions at ${radius}`,
      });
      const item = within(menu).getByRole("menuitem", { name: "Duplicate" });
      const corner = parseFloat(getComputedStyle(item).borderTopLeftRadius);
      if (radius === "none") await expect(corner).toBe(0);
      else
        await expect(corner).toBeLessThan(
          parseFloat(getComputedStyle(menu).borderTopLeftRadius),
        );
      corners.push(corner);
      await userEvent.keyboard("{Escape}");
    }
    /* Each step rounder than the one before. */
    await expect(corners).toEqual([...corners].sort((a, b) => a - b));
    await expect(new Set(corners).size).toBe(corners.length);
  },
};

/** A disabled link has no address, so neither a click nor a middle-click opens it. */
export const StatesDisabledLinkHasNoAddress: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    open: undefined,
    items: [
      { id: "report", label: "Open the report", href: "#", disabled: true },
      { id: "help", label: "Help", href: "#" },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const disabled = await canvas.findByRole("menuitem", {
      name: "Open the report",
    });
    await expect(disabled).not.toHaveAttribute("href");
    await expect(disabled).toHaveAttribute("aria-disabled", "true");
    await expect(
      canvas.getByRole("menuitem", { name: "Help" }),
    ).toHaveAttribute("href", "#");
  },
};

/** The dangerous action takes the danger color, with a line above it. */
export const LayoutDangerousActionStandsApart: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    items: [
      { id: "edit", label: "Edit pattern", onSelect: fn() },
      {
        id: "delete",
        label: "Delete pattern",
        tone: "danger",
        separatorBefore: true,
        onSelect: fn(),
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const menu = await canvas.findByRole("menu");
    await expect(
      within(menu).getByRole("menuitem", { name: "Delete pattern" }),
    ).toHaveClass("text-danger-text");
    await expect(within(menu).getByRole("separator")).toBeInTheDocument();
  },
};

/** The success action takes the success color. */
export const LayoutSuccessActionTakesItsColor: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    items: [
      { id: "edit", label: "Edit pattern", onSelect: fn() },
      {
        id: "approve",
        label: "Approve pattern",
        tone: "success",
        onSelect: fn(),
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
    const menu = await canvas.findByRole("menu");
    await expect(
      within(menu).getByRole("menuitem", { name: "Approve pattern" }),
    ).toHaveClass("text-success-text");
  },
};

/**
 * In right-to-left a start-aligned menu meets its trigger's right edge, and
 * `side="start"` opens to the trigger's right. Up and Down don't change.
 */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: function Render(args) {
    const [openSide, setOpenSide] = useState<AnchorSide | null>(null);
    return (
      <div style={{ display: "flex", gap: "16rem", padding: "0 16rem" }}>
        {(["bottom", "start"] as const).map((side) => (
          <Menu
            {...args}
            key={side}
            side={side}
            label={`Actions to the ${side}`}
            open={openSide === side}
            onOpenChange={(next) => setOpenSide(next ? side : null)}
            trigger={
              <Button variant="outline" tone="neutral">
                {side}
              </Button>
            }
          />
        ))}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const below = canvas.getByRole("button", { name: "bottom" });
    await userEvent.click(below);
    const belowMenu = canvas.getByRole("menu", {
      name: "Actions to the bottom",
    });
    await waitFor(() =>
      expect(
        Math.abs(
          belowMenu.getBoundingClientRect().right -
            below.getBoundingClientRect().right,
        ),
      ).toBeLessThan(1),
    );
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      within(belowMenu).getByRole("menuitem", { name: "Duplicate" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    const start = canvas.getByRole("button", { name: "start" });
    await userEvent.click(start);
    const startMenu = canvas.getByRole("menu", {
      name: "Actions to the start",
    });
    await waitFor(() =>
      expect(startMenu.getBoundingClientRect().left).toBeGreaterThanOrEqual(
        start.getBoundingClientRect().right,
      ),
    );
  },
};
