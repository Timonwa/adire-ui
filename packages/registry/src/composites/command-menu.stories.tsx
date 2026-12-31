import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Link } from "@/ui/base/link";
import {
  CommandMenu,
  type CommandMenuGroup,
  type CommandMenuProps,
  type CommandMenuSize,
} from "@/ui/composites/command-menu";
import { SIZES } from "@/lib/utils/scales";

const COMMANDS: CommandMenuGroup[] = [
  {
    label: "Patterns",
    options: [
      { value: "new-pattern", label: "New pattern", shortcut: "⌘ N" },
      {
        value: "import",
        label: "Import a pattern",
        description: "From a photo or a file",
      },
      {
        value: "dye",
        label: "Change the dye",
        keywords: ["colour", "color", "indigo"],
      },
    ],
  },
  {
    label: "Go to",
    options: [
      { value: "orders", label: "Orders" },
      { value: "dyers", label: "Dyers" },
      { value: "archive", label: "Archive", disabled: true },
    ],
  },
];

/* Holds the open state, as an app would, with a button to open the menu. */
function Demo(args: CommandMenuProps) {
  const [open, setOpen] = useState(args.open);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open the command menu</Button>
      <CommandMenu
        {...args}
        open={open}
        onOpenChange={(next) => {
          args.onOpenChange(next);
          setOpen(next);
        }}
      />
    </>
  );
}

const meta = {
  title: "Composites/Overlay/CommandMenu",
  component: CommandMenu,
  args: {
    open: false,
    items: COMMANDS,
    onOpenChange: fn(),
    onSelect: fn(),
  },
  argTypes: {
    open: { control: false, description: "Whether the menu is open" },
    onOpenChange: {
      control: false,
      description: "Called when the menu opens or closes",
    },
    items: { control: false, description: "The commands, in order" },
    onSelect: {
      control: false,
      description: "Called with the chosen command's value",
    },
    shortcut: {
      control: "text",
      description: "The key that opens the menu with Cmd or Ctrl",
    },
    label: { control: "text", description: "The menu's accessible name" },
    placeholder: {
      control: "text",
      description: "The text in the empty search field",
    },
    footer: {
      control: false,
      description:
        "The row under the commands: the keys by default, your own content, or `null` for none",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The search text and the commands' size",
    },
    labels: {
      control: false,
      description: "The words the menu shows and reads",
    },
    className: { control: false, description: "Classes for the panel" },
  },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof CommandMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A button that opens the menu, which Cmd+K or Ctrl+K also opens. */
export const Default: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open the command menu</Button>
        <CommandMenu {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
};

/** Each size sets the search text and the commands together. */
export const Sizes: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState<CommandMenuSize | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {SIZES.map((size) => (
          <Button
            key={size}
            variant="outline"
            tone="neutral"
            onClick={() => setOpen(size)}
          >
            {size}
          </Button>
        ))}
        {open && (
          <CommandMenu
            {...args}
            open
            size={open}
            label={`Command menu (${open})`}
            onOpenChange={() => setOpen(null)}
          />
        )}
      </div>
    );
  },
};

/**
 * `shortcut` opens the menu from anywhere on the page, with ⌘ and the key on a Mac or
 * Ctrl and the key elsewhere.
 */
export const WithShortcut: Story = {
  args: { shortcut: "k" },
};

/** `footer` puts your own content under the commands in place of the keys, such as a link to help. Open it to see. */
export const WithYourOwnFooter: Story = {
  args: {
    footer: (
      <>
        Can’t find a command?{" "}
        <Link href="#help" variant="underline">
          Ask for help
        </Link>
      </>
    ),
  },
};

/** `footer={null}` leaves only the search and the commands. Open it to see. */
export const WithoutAFooter: Story = {
  args: { footer: null },
};

/** The menu as it opens, with its commands in groups. */
export const Open: Story = {
  args: { open: true },
};

/** `className` styles the panel, here with your brand's gradient and rounder corners. Open it to see. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-3xl border-violet-500 bg-linear-to-br from-violet-100 to-fuchsia-100 dark:from-violet-950 dark:to-fuchsia-950",
  },
};

/** Typing narrows the commands by each word and their keywords; Enter runs the first and closes. */
export const ActionsSearchNarrowsAndEnterRuns: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: true },
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const search = await body.findByRole("combobox", {
      name: "Search commands",
    });
    await userEvent.type(search, "colour");
    await expect(body.getAllByRole("option").map((o) => o.textContent)).toEqual(
      ["Change the dye"],
    );
    await userEvent.keyboard("{Enter}");
    await expect(args.onSelect).toHaveBeenCalledWith("dye");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
};

/** The arrows move the active command and skip a disabled one. */
export const KeyboardArrowsSkipADisabledCommand: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: true },
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const search = await body.findByRole("combobox", {
      name: "Search commands",
    });
    await expect(search).toHaveAttribute(
      "aria-activedescendant",
      body.getByRole("option", { name: "New pattern" }).id,
    );
    await userEvent.click(search);
    await userEvent.keyboard("{ArrowUp}");
    /* Up from the first stays there; Page Down jumps to the last command that can run. */
    await userEvent.keyboard("{PageDown}");
    await expect(search).toHaveAttribute(
      "aria-activedescendant",
      body.getByRole("option", { name: "Dyers" }).id,
    );
    await userEvent.keyboard("{Enter}");
    await expect(args.onSelect).toHaveBeenCalledWith("dyers");
  },
};

/** The shortcut opens a named dialog with focus in the search field. */
export const FocusStartsInTheSearch: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithShortcut.args },
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await expect(body.queryByRole("dialog")).toBeNull();
    await userEvent.keyboard("{Control>}k{/Control}");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    const dialog = await body.findByRole("dialog", { name: "Command menu" });
    await waitFor(() =>
      expect(
        within(dialog).getByRole("combobox", { name: "Search commands" }),
      ).toHaveFocus(),
    );
  },
};

/** With nothing matching, the menu says so. */
export const AnnouncementsSayWhenNothingMatches: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: true },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const search = await body.findByRole("combobox", {
      name: "Search commands",
    });
    await userEvent.type(search, "zzz");
    await expect(body.getByRole("status")).toHaveTextContent(
      "No commands found",
    );
    await expect(body.queryAllByRole("option")).toHaveLength(0);
  },
};

/** The footer stays in view under the commands as they scroll. */
export const LayoutFooterStaysAsTheCommandsScroll: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithYourOwnFooter.args, open: true },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const list = await body.findByRole("listbox");
    const link = body.getByRole("link", { name: "Ask for help" });
    await expect(list.contains(link)).toBe(false);
    /* The window grows as it opens, which would move the footer between the two reads. */
    await Promise.all(
      body
        .getByRole("dialog")
        .getAnimations()
        .map((motion) => motion.finished),
    );
    const before = link.getBoundingClientRect().top;
    await expect(before).toBeGreaterThanOrEqual(
      list.getBoundingClientRect().bottom,
    );
    list.scrollTop = list.scrollHeight;
    await expect(list.scrollTop).toBeGreaterThan(0);
    await expect(link.getBoundingClientRect().top).toBe(before);
  },
};

/** In right to left the search text starts at the right and a shortcut sits at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  args: { open: true },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const option = await body.findByRole("option", { name: "New pattern" });
    const label = option.querySelector('[data-slot="command-menu-item-label"]');
    const shortcut = option.querySelector("kbd");
    await expect(label?.getBoundingClientRect().left ?? 0).toBeGreaterThan(
      shortcut?.getBoundingClientRect().left ?? 0,
    );
  },
};
