import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { Link } from "@/ui/base/link";
import { ContextMenu } from "@/ui/composites/context-menu";
import { MENU_RADII, type MenuItem } from "@/ui/composites/menu";
import { SIZES } from "@/lib/utils/scales";

const ITEMS: MenuItem[] = [
  { id: "open", label: "Open pattern", onSelect: fn() },
  { id: "duplicate", label: "Duplicate", shortcut: "⌘D", onSelect: fn() },
  {
    id: "move",
    label: "Move to",
    items: [
      { id: "indigo", label: "Indigo collection" },
      { id: "kola", label: "Kola collection" },
    ],
  },
  {
    id: "delete",
    label: "Delete pattern",
    tone: "danger",
    separatorBefore: true,
    onSelect: fn(),
  },
];

function Area({
  hint = "Right-click here, or press and hold on a touch screen",
}: {
  hint?: string;
}) {
  return (
    <div
      style={{
        display: "grid",
        placeContent: "center",
        justifyItems: "center",
        gap: "0.25rem",
        padding: "1rem",
        textAlign: "center",
        minHeight: "10rem",
        border: "1px dashed var(--border-strong)",
        borderRadius: "0.75rem",
      }}
    >
      <Link href="#eleko" variant="underline">
        Eleko pattern
      </Link>
      <p className="text-muted">{hint}</p>
    </div>
  );
}

const meta = {
  title: "Composites/Overlay/ContextMenu",
  component: ContextMenu,
  args: {
    items: ITEMS,
    label: "Pattern actions",
    children: <Area />,
    onOpenChange: fn(),
    onSelect: fn(),
  },
  argTypes: {
    children: { control: false, description: "The area the menu opens over" },
    items: {
      control: false,
      description: "The menu's items, the shape Menu takes",
    },
    label: { control: "text", description: "The menu's accessible name" },
    open: {
      control: false,
      description: "Whether the menu is open, to control it",
    },
    onOpenChange: {
      control: false,
      description: "Called when the menu opens or closes",
    },
    onSelect: { control: false, description: "Called with the chosen item" },
    closeOnSelect: {
      control: "boolean",
      description: "Whether choosing an action closes the menu",
    },
    longPressDelay: {
      control: "number",
      description: "How long a touch is held to open",
    },
    disabled: {
      control: "boolean",
      description: "Leaves the browser's own menu in place",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The items' and panel's size",
    },
    radius: {
      control: "select",
      options: [...MENU_RADII],
      description: "The panel's corners",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A menu of actions for one thing on the page, as a right-click on a file gives. Right-click
 * the area, or press and hold it on a touch screen. A plain click does nothing.
 */
export const Default: Story = {};

/** Each size sets the menu's padding and text. Right-click an area to see it. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <ContextMenu {...args} size={size}>
            <Area />
          </ContextMenu>
        </div>
      ))}
    </div>
  ),
};

/** The corners of the menu, from square to round. Right-click an area to see it. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {MENU_RADII.map((radius) => (
        <div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{radius}</p>
          <ContextMenu {...args} radius={radius}>
            <Area />
          </ContextMenu>
        </div>
      ))}
    </div>
  ),
};

/** `closeOnSelect={false}` keeps the menu open after a choice, so the reader can make another. */
export const StaysOpenAfterAChoice: Story = {
  args: { closeOnSelect: false },
};

/** `disabled` leaves the browser's own menu in place. */
export const Disabled: Story = {
  args: {
    disabled: true,
    children: <Area hint="Right-click here for the browser's own menu" />,
  },
};

/** `className` styles the area the menu opens over, not the menu, here with a gradient and rounder corners. */
export const CustomClasses: Story = {
  args: {
    className:
      "overflow-hidden rounded-3xl bg-linear-to-r from-violet-500/20 to-fuchsia-500/20",
  },
};

/** Choosing an item runs it and closes the menu. */
export const ActionsChoosingRunsAndCloses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvasElement.querySelector(
      '[data-slot="context-menu"]',
    ) as HTMLElement;
    fireEvent.contextMenu(area, { clientX: 40, clientY: 40 });
    const menu = await canvas.findByRole("menu", { name: "Pattern actions" });
    await userEvent.click(
      within(menu).getByRole("menuitem", { name: "Duplicate" }),
    );
    await expect(args.onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "duplicate" }),
    );
    await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
  },
};

/** A right-click opens a named menu at the pointer, with focus on its first item, and blocks the browser's own. */
export const ActionsRightClickOpensAtThePointer: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvasElement.querySelector(
      '[data-slot="context-menu"]',
    ) as HTMLElement;
    const box = area.getBoundingClientRect();
    const event = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: box.left + 20,
      clientY: box.top + 30,
    });
    area.dispatchEvent(event);
    await expect(event.defaultPrevented).toBe(true);
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    const menu = await canvas.findByRole("menu", { name: "Pattern actions" });
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Open pattern" }),
      ).toHaveFocus(),
    );
    await waitFor(() =>
      expect(
        Math.abs(menu.getBoundingClientRect().top - (box.top + 30)),
      ).toBeLessThan(12),
    );
  },
};

/** A long press opens the menu where the finger rests, for touch screens that send no right-click. */
export const ActionsLongPressOpensIt: Story = {
  tags: ["behavior", "!autodocs"],
  args: { longPressDelay: 50 },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvasElement.querySelector(
      '[data-slot="context-menu"]',
    ) as HTMLElement;
    const box = area.getBoundingClientRect();
    const finger = {
      pointerType: "touch",
      clientX: box.left + 20,
      clientY: box.top + 30,
    };
    fireEvent.pointerDown(area, finger);
    /* A finger is never still, so a small drift keeps the press. */
    fireEvent.pointerMove(area, { ...finger, clientX: finger.clientX + 4 });
    await expect(args.onOpenChange).not.toHaveBeenCalled();
    const menu = await canvas.findByRole("menu", { name: "Pattern actions" });
    fireEvent.pointerUp(area, finger);
    await expect(args.onOpenChange).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(
        Math.abs(menu.getBoundingClientRect().top - finger.clientY),
      ).toBeLessThan(12),
    );
  },
};

/** A tap, a scroll and a mouse button held down aren't long presses, so none opens the menu. */
export const ActionsOnlyALongPressCounts: Story = {
  tags: ["behavior", "!autodocs"],
  args: { longPressDelay: 50 },
  play: async ({ args, canvasElement }) => {
    const area = canvasElement.querySelector(
      '[data-slot="context-menu"]',
    ) as HTMLElement;
    const finger = { pointerType: "touch", clientX: 40, clientY: 40 };
    /* Past the delay each time, so a menu that was going to open would have. */
    const settle = () => new Promise((resolve) => setTimeout(resolve, 120));
    fireEvent.pointerDown(area, finger);
    fireEvent.pointerUp(area, finger);
    await settle();
    fireEvent.pointerDown(area, finger);
    fireEvent.pointerMove(area, { ...finger, clientY: 70 });
    await settle();
    fireEvent.pointerDown(area, finger);
    fireEvent.pointerCancel(area, finger);
    await settle();
    fireEvent.pointerDown(area, { ...finger, pointerType: "mouse" });
    await settle();
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

/** Shift+F10 opens the menu from the keyboard; Escape closes it and focus goes back. */
export const KeyboardShiftF10OpensIt: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: "Eleko pattern" });
    link.focus();
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    const menu = await canvas.findByRole("menu", { name: "Pattern actions" });
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Open pattern" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
    await expect(link).toHaveFocus();
  },
};

/** The keyboard's menu key opens it too, and other keys pass through to what's focused. */
export const KeyboardMenuKeyOpensIt: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("link", { name: "Eleko pattern" }).focus();
    await userEvent.keyboard("{F10}a");
    await expect(args.onOpenChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{ContextMenu}");
    const menu = await canvas.findByRole("menu", { name: "Pattern actions" });
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Open pattern" }),
      ).toHaveFocus(),
    );
  },
};

/** `disabled` leaves the browser's own context menu, and opens nothing. */
export const StatesDisabledLeavesTheBrowsersMenu: Story = {
  tags: ["behavior", "!autodocs"],
  args: { disabled: true, longPressDelay: 50 },
  play: async ({ args, canvasElement }) => {
    const area = canvasElement.querySelector(
      '[data-slot="context-menu"]',
    ) as HTMLElement;
    const event = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
    });
    area.dispatchEvent(event);
    await expect(event.defaultPrevented).toBe(false);
    fireEvent.pointerDown(area, { pointerType: "touch" });
    await new Promise((resolve) => setTimeout(resolve, 120));
    within(canvasElement).getByRole("link", { name: "Eleko pattern" }).focus();
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

/** Inside a parent that's moved and scaled, the menu still opens at the pointer. */
export const LayoutOpensAtThePointerInAScaledParent: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div style={{ transform: "translate(20px, 30px) scale(0.9)" }}>
      <ContextMenu {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvasElement.querySelector(
      '[data-slot="context-menu"]',
    ) as HTMLElement;
    const box = area.getBoundingClientRect();
    const y = box.top + 20;
    fireEvent.contextMenu(area, {
      clientX: box.left + box.width / 2,
      clientY: y,
    });
    const menu = await canvas.findByRole("menu", { name: "Pattern actions" });
    await waitFor(() => {
      const gap = menu.getBoundingClientRect().top - y;
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(gap).toBeLessThan(12);
    });
  },
};

/** In right to left the menu still opens at the pointer, and a submenu opens to the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvasElement.querySelector(
      '[data-slot="context-menu"]',
    ) as HTMLElement;
    const box = area.getBoundingClientRect();
    fireEvent.contextMenu(area, {
      clientX: box.left + box.width / 2,
      clientY: box.top + 20,
    });
    const menu = await canvas.findByRole("menu", { name: "Pattern actions" });
    const move = within(menu).getByRole("menuitem", { name: "Move to" });
    await userEvent.click(move);
    const submenu = await canvas.findByRole("menu", { name: "Move to" });
    /* Which side, not the exact edge: a narrow window can push the submenu back over the menu a little. */
    await waitFor(() => {
      const sub = submenu.getBoundingClientRect();
      const top = menu.getBoundingClientRect();
      expect(sub.left + sub.width / 2).toBeLessThan(top.left + top.width / 2);
    });
  },
};
