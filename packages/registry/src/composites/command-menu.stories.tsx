import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import { Button } from "@/ui/base/button";
import { Link } from "@/ui/base/link";
import {
  CommandMenu,
  type CommandMenuGroup,
  type CommandMenuItem,
  type CommandMenuProps,
  type CommandMenuSize,
  type CommandMenuWidth,
} from "@/ui/composites/command-menu";
import { PANEL_WIDTHS, SIZES } from "@/lib/utils/scales";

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

const PAGES: CommandMenuItem[] = [
  {
    value: "oniko",
    label: "Oniko",
    description: "Tied with raffia before it's dyed",
    href: "#oniko",
  },
  {
    value: "eleko",
    label: "Eleko",
    description: "Painted with cassava paste before it's dyed",
    href: "#eleko",
  },
  {
    value: "alabere",
    label: "Alabere",
    description: "Sewn by hand before it's dyed",
    href: "#alabere",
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
    inputValue: {
      control: false,
      description: "The typed text, to control it",
    },
    onInputValueChange: {
      control: false,
      description:
        "Called with the typed text, and with an empty string on close",
    },
    filter: {
      control: false,
      description:
        "Which commands show for the typed text, or `false` when you search yourself",
    },
    loading: {
      control: "boolean",
      description: "Shows that results are arriving",
    },
    empty: {
      control: "text",
      description: "What shows when there are no commands",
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
    width: {
      control: "select",
      options: [...PANEL_WIDTHS],
      description: "The menu's maximum width; `size` sets the text",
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

/** How wide the menu can get. A wider one suits long names and descriptions, such as search results. */
export const Widths: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState<CommandMenuWidth | null>(null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        {PANEL_WIDTHS.map((width) => (
          <Button
            key={width}
            variant="outline"
            tone="neutral"
            onClick={() => setOpen(width)}
          >
            {width}
          </Button>
        ))}
        {open && (
          <CommandMenu
            {...args}
            open
            width={open}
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

/** `empty` puts your own message in place of the commands when there are none, here before any are added. Open it to see. */
export const WithYourOwnMessage: Story = {
  args: { items: [], empty: "Search for a pattern, a dyer or an order." },
};

/** While `loading`, a spinner sits beside the search, and "Loading…" shows until there are commands. Open it to see. */
export const Loading: Story = {
  args: { items: [], loading: true },
};

/** `href` makes a command open a page, which the reader can also open in a new tab with Cmd or Ctrl and a click. Open it to see. */
export const OpensPages: Story = {
  args: { items: PAGES },
};

/**
 * `filter={false}` shows `items` as you give them, so your server can do the searching.
 * `onInputValueChange` says what to search for. Open it and type "raffia".
 */
export const SearchesYourServer: Story = {
  args: { items: [] },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [text, setText] = useState("");
    const [results, setResults] = useState<CommandMenuItem[]>([]);
    const [loading, setLoading] = useState(false);
    const request = useRef<number | undefined>(undefined);

    function search(next: string) {
      setText(next);
      window.clearTimeout(request.current);
      setLoading(next !== "");
      if (next === "") {
        setResults([]);
        return;
      }
      /* Your request to the server goes here. */
      request.current = window.setTimeout(() => {
        const word = next.toLowerCase();
        setResults(
          PAGES.filter((page) =>
            `${page.label} ${page.description}`.toLowerCase().includes(word),
          ),
        );
        setLoading(false);
      }, 400);
    }

    return (
      <>
        <Button onClick={() => setOpen(true)}>Search the patterns</Button>
        <CommandMenu
          {...args}
          open={open}
          onOpenChange={setOpen}
          items={results}
          filter={false}
          inputValue={text}
          onInputValueChange={search}
          loading={loading}
          label="Search the patterns"
          placeholder="Search the patterns"
          empty={
            text === ""
              ? "Search by name or by how the cloth is made."
              : `No patterns match “${text}”`
          }
        />
      </>
    );
  },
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

/** With `filter={false}` every item stays, whatever is typed, and each change of text is reported. */
export const ActionsYourOwnSearchKeepsEveryItem: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: true, filter: false, onInputValueChange: fn() },
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const search = await body.findByRole("combobox", {
      name: "Search commands",
    });
    await userEvent.type(search, "zz");
    await expect(body.getAllByRole("option")).toHaveLength(6);
    await expect(args.onInputValueChange).toHaveBeenLastCalledWith("zz");
    await userEvent.click(body.getByRole("button", { name: "Close" }));
    await expect(args.onInputValueChange).toHaveBeenLastCalledWith("");
  },
};

/** Results from a server replace the hint, and a search that finds nothing says what it looked for. */
export const ActionsServerResultsArrive: Story = {
  ...SearchesYourServer,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      body.getByRole("button", { name: "Search the patterns" }),
    );
    const search = await body.findByRole("combobox");
    await expect(body.getByRole("status")).toHaveTextContent(
      "Search by name or by how the cloth is made.",
    );
    /* Not in any name, so only a search outside the menu finds it. */
    await userEvent.type(search, "raffia");
    await expect(search).toHaveAttribute("aria-busy", "true");
    await expect(await body.findByRole("option")).toHaveTextContent("Oniko");
    await expect(search).not.toHaveAttribute("aria-busy");
    await userEvent.clear(search);
    await userEvent.type(search, "velvet");
    await waitFor(() =>
      expect(body.getByRole("status")).toHaveTextContent(
        "No patterns match “velvet”",
      ),
    );
  },
};

/** A command with an `href` is a link. A click follows it and closes the menu; with Cmd or Ctrl held, the menu stays open. */
export const ActionsLinksFollowTheirAddress: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...OpensPages.args, open: true },
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const option = await body.findByRole("option", { name: /^Eleko/ });
    await expect(option.tagName).toBe("A");
    await expect(option).toHaveAttribute("href", "#eleko");
    /* Stopped here, so the test opens no tab and leaves the story's address alone. */
    const followed = fn((event: Event) => event.preventDefault());
    canvasElement.ownerDocument.addEventListener("click", followed);
    try {
      const user = userEvent.setup();
      await user.keyboard("{Meta>}");
      await user.click(option);
      await user.keyboard("{/Meta}");
      await expect(followed).toHaveBeenCalledTimes(1);
      await expect(args.onSelect).not.toHaveBeenCalled();
      await expect(args.onOpenChange).not.toHaveBeenCalled();
      await userEvent.click(option);
      await expect(followed).toHaveBeenCalledTimes(2);
      await expect(args.onSelect).toHaveBeenCalledWith("eleko");
      await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    } finally {
      canvasElement.ownerDocument.removeEventListener("click", followed);
    }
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

/** A pointer resting where a command appears leaves the keyboard's place alone; moving it takes over. */
export const KeyboardIgnoresARestingPointer: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: true },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const search = await body.findByRole("combobox");
    const first = body.getByRole("option", { name: "New pattern" });
    const orders = body.getByRole("option", { name: "Orders" });
    /* What the browser sends when a list changes under a pointer that hasn't moved. */
    await fireEvent.mouseOver(orders);
    await expect(search).toHaveAttribute("aria-activedescendant", first.id);
    await fireEvent.mouseMove(orders);
    await expect(search).toHaveAttribute("aria-activedescendant", orders.id);
  },
};

/** Enter follows the active link, as a click does. */
export const KeyboardEnterFollowsALink: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...OpensPages.args, open: true },
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("combobox"));
    const followed = fn((event: Event) => event.preventDefault());
    canvasElement.ownerDocument.addEventListener("click", followed);
    try {
      await userEvent.keyboard("{ArrowDown}{Enter}");
      await expect(followed).toHaveBeenCalledTimes(1);
      await expect(args.onSelect).toHaveBeenCalledWith("eleko");
      await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    } finally {
      canvasElement.ownerDocument.removeEventListener("click", followed);
    }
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

/** Typing says how many commands match, and nothing is said before that. */
export const AnnouncementsSayHowManyMatch: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: true },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const search = await body.findByRole("combobox", {
      name: "Search commands",
    });
    const status = body.getByRole("status");
    await expect(status).toBeEmptyDOMElement();
    await userEvent.type(search, "pattern");
    await expect(status).toHaveTextContent("2 results");
    await userEvent.type(search, " photo");
    await expect(body.queryByText("2 results")).toBeNull();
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

/** `width` sets how wide the menu can get. */
export const LayoutWidthWidensTheMenu: Story = {
  tags: ["behavior", "!autodocs"],
  args: { open: true, width: "xl" },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const menu = await body.findByRole("dialog");
    /* 28rem is the default, `md`. */
    await expect(
      Number.parseFloat(getComputedStyle(menu).maxWidth),
    ).toBeGreaterThan(28 * 16);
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
