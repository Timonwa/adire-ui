import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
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

function Area() {
  return (
    <div
      style={{
        display: "grid",
        placeItems: "center",
        minHeight: "10rem",
        border: "1px dashed var(--border-strong)",
        borderRadius: "0.75rem",
      }}
    >
      <button type="button">Eleko pattern</button>
    </div>
  );
}

const meta = {
  title: "Composites/Overlay/ContextMenu",
  component: ContextMenu,
  args: {
    items: ITEMS,
    label: "Pattern actions",
    size: "md",
    radius: "md",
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

/** An area that opens a menu of actions where the reader right-clicks or long-presses. */
export const Default: Story = {};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A right-click opens a named menu at the pointer, with focus on its first item, and blocks the browser's own. */
export const RightClickOpensAtThePointer: Story = {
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

/** Shift+F10 opens the menu from the keyboard; Escape closes it and focus goes back. */
export const ShiftF10OpensFromTheKeyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Eleko pattern" });
    button.focus();
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    const menu = await canvas.findByRole("menu", { name: "Pattern actions" });
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Open pattern" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
    await expect(button).toHaveFocus();
  },
};

/** Choosing an item runs it and closes the menu. */
export const ChoosingRunsAndCloses: Story = {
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

/** `disabled` leaves the browser's own context menu, and opens nothing. */
export const DisabledLeavesTheBrowsersMenu: Story = {
  args: { disabled: true },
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
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
};

/** In right to left the menu still opens at the pointer, and a submenu opens to the left. */
export const RightToLeft: Story = {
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
