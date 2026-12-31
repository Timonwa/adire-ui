import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { MENU_RADII } from "@/ui/composites/menu";
import { Menubar, type MenubarMenu } from "@/ui/composites/menubar";
import { SIZES } from "@/lib/utils/scales";

const MENUS: MenubarMenu[] = [
  {
    id: "file",
    label: "File",
    items: [
      { id: "new", label: "New pattern", shortcut: "⌘N" },
      { id: "open", label: "Open" },
      {
        id: "export",
        label: "Export",
        items: [
          { id: "png", label: "As an image" },
          { id: "pdf", label: "As a print sheet" },
        ],
      },
    ],
  },
  {
    id: "edit",
    label: "Edit",
    items: [
      { id: "undo", label: "Undo", shortcut: "⌘Z" },
      { id: "redo", label: "Redo" },
    ],
  },
  {
    id: "dye",
    label: "Dye",
    disabled: true,
    items: [{ id: "indigo", label: "Indigo" }],
  },
  {
    id: "view",
    label: "View",
    items: [
      { id: "grid", label: "Show the grid", type: "checkbox", checked: true },
      { id: "zoom", label: "Zoom to fit" },
    ],
  },
];

const meta = {
  title: "Composites/Navigation/Menubar",
  component: Menubar,
  args: {
    menus: MENUS,
    label: "Pattern editor",
    onSelect: fn(),
  },
  argTypes: {
    menus: { control: false, description: "The menus, in order along the bar" },
    label: { control: "text", description: "The bar's accessible name" },
    onSelect: {
      control: false,
      description: "Called with the item chosen in any menu",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The bar's and menus' size",
    },
    radius: {
      control: "select",
      options: [...MENU_RADII],
      description: "The bar's and menus' corners",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Menubar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A bar of menus, as at the top of a pattern editor, with one turned off. */
export const Default: Story = {};

/** Each size sets the bar and its menus together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <Menubar {...args} size={size} label={`Pattern editor, ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** The corners of the bar and its menus, from square to round. Open one to see its menu. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {MENU_RADII.map((radius) => (
        <div key={radius} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{radius}</p>
          <Menubar
            {...args}
            radius={radius}
            label={`Pattern editor, ${radius}`}
          />
        </div>
      ))}
    </div>
  ),
};

/** `className` styles the bar, here with a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20",
  },
};

/** With a menu open, the pointer moves the open menu along the bar; a disabled menu never opens. */
export const ActionsHoverMovesTheOpenMenu: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("menuitem", { name: "File" }));
    await canvas.findByRole("menu", { name: "File" });
    await userEvent.hover(canvas.getByRole("menuitem", { name: "Edit" }));
    await expect(
      canvas.getByRole("menuitem", { name: "Edit" }),
    ).toHaveAttribute("aria-expanded", "true");
    await expect(
      canvas.getByRole("menuitem", { name: "File" }),
    ).toHaveAttribute("aria-expanded", "false");
    await userEvent.hover(canvas.getByRole("menuitem", { name: "Dye" }));
    await expect(canvas.getByRole("menuitem", { name: "Dye" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  },
};

/** A second press closes a menu, and a disabled one never opens. */
export const ActionsPressingAgainCloses: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const file = canvas.getByRole("menuitem", { name: "File" });
    await userEvent.click(file);
    await expect(file).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(file);
    await expect(file).toHaveAttribute("aria-expanded", "false");
    const dye = canvas.getByRole("menuitem", { name: "Dye" });
    await userEvent.click(dye);
    await userEvent.keyboard("{ArrowDown}");
    await expect(dye).toHaveAttribute("aria-expanded", "false");
  },
};

/** One Tab stop: the arrows move along the bar, skipping a disabled menu, and wrap. */
export const KeyboardMovesAlongTheBar: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("menubar", { name: "Pattern editor" }),
    ).toBeInTheDocument();
    const next =
      document.documentElement.dir === "rtl" ? "{ArrowLeft}" : "{ArrowRight}";
    await userEvent.tab();
    await expect(canvas.getByRole("menuitem", { name: "File" })).toHaveFocus();
    await userEvent.keyboard(next);
    await expect(canvas.getByRole("menuitem", { name: "Edit" })).toHaveFocus();
    await userEvent.keyboard(next);
    await expect(canvas.getByRole("menuitem", { name: "View" })).toHaveFocus();
    await userEvent.keyboard(next);
    await expect(canvas.getByRole("menuitem", { name: "File" })).toHaveFocus();
    await expect(
      canvas.getByRole("menuitem", { name: "Edit" }),
    ).toHaveAttribute("tabindex", "-1");
  },
};

/** Home and End go to the first and last menu the reader can open, and Enter opens it. */
export const KeyboardJumpsToEnds: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{End}");
    const view = canvas.getByRole("menuitem", { name: "View" });
    await expect(view).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(canvas.getByRole("menuitem", { name: "File" })).toHaveFocus();
    await userEvent.keyboard("{End}{Enter}");
    await expect(view).toHaveAttribute("aria-expanded", "true");
  },
};

/** Down opens a menu onto its first item; with one open, the arrow moves to the next menu, open. */
export const KeyboardMovesTheOpenMenu: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next =
      document.documentElement.dir === "rtl" ? "{ArrowLeft}" : "{ArrowRight}";
    const file = canvas.getByRole("menuitem", { name: "File" });
    file.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(file).toHaveAttribute("aria-expanded", "true");
    const fileMenu = await canvas.findByRole("menu", { name: "File" });
    await waitFor(() =>
      expect(
        within(fileMenu).getByRole("menuitem", { name: "New pattern" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard(next);
    await expect(file).toHaveAttribute("aria-expanded", "false");
    const editMenu = await canvas.findByRole("menu", { name: "Edit" });
    await waitFor(() =>
      expect(
        within(editMenu).getByRole("menuitem", { name: "Undo" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("menuitem", { name: "Edit" })).toHaveFocus();
    await waitFor(() =>
      expect(canvas.queryByRole("menu", { name: "Edit" })).toBeNull(),
    );
  },
};

/** Choosing an item runs it, closes the menu and returns focus to the bar. */
export const FocusReturnsToTheBarAfterAChoice: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const edit = canvas.getByRole("menuitem", { name: "Edit" });
    await userEvent.click(edit);
    const menu = await canvas.findByRole("menu", { name: "Edit" });
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Redo" }));
    await expect(args.onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "redo" }),
    );
    await waitFor(() => expect(canvas.queryByRole("menu")).toBeNull());
    await expect(edit).toHaveFocus();
  },
};

/** The bar and the menus' names in it follow `radius`, as the open menu does. */
export const StatesBarFollowsTheRadius: Story = {
  ...Radii,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const corner = (element: HTMLElement) =>
      parseFloat(getComputedStyle(element).borderTopLeftRadius);
    const corners = MENU_RADII.map((radius) => {
      const bar = canvas.getByRole("menubar", {
        name: `Pattern editor, ${radius}`,
      });
      const file = within(bar).getByRole("menuitem", { name: "File" });
      return { bar: corner(bar), file: corner(file) };
    });
    await expect(corners[0]).toEqual({ bar: 0, file: 0 });
    for (const [index, { bar, file }] of corners.entries()) {
      if (index === 0) continue;
      await expect(file).toBeLessThan(bar);
      await expect(bar).toBeGreaterThan(corners[index - 1]?.bar ?? 0);
      await expect(file).toBeGreaterThan(corners[index - 1]?.file ?? 0);
    }
  },
};

/** In right to left the first menu sits rightmost, and the left arrow moves to the next. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const file = canvas.getByRole("menuitem", { name: "File" });
    const edit = canvas.getByRole("menuitem", { name: "Edit" });
    await expect(file.getBoundingClientRect().left).toBeGreaterThan(
      edit.getBoundingClientRect().left,
    );
    file.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(edit).toHaveFocus();
  },
};
