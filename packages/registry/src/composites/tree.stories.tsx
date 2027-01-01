import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Tree, type TreeNode } from "@/ui/composites/tree";
import { SIZES } from "@/lib/utils/scales";

const FILES: TreeNode[] = [
  {
    id: "patterns",
    label: "Patterns",
    children: [
      { id: "eleko", label: "Eleko" },
      {
        id: "tied",
        label: "Tied and stitched",
        children: [
          { id: "oniko", label: "Oniko" },
          { id: "alabere", label: "Alabere" },
        ],
      },
    ],
  },
  { id: "dyes", label: "Dyes", children: [{ id: "indigo", label: "Indigo" }] },
  { id: "notes", label: "Notes" },
  { id: "archive", label: "Archive", disabled: true },
];

const meta = {
  title: "Composites/Navigation/Tree",
  component: Tree,
  args: {
    items: FILES,
    label: "Pattern files",
    onExpandedChange: fn(),
    onSelectedChange: fn(),
  },
  argTypes: {
    items: { control: false, description: "The top-level items, in order" },
    label: { control: "text", description: "The tree's accessible name" },
    expanded: {
      control: false,
      description: "The open items, to control them",
    },
    defaultExpanded: { control: false, description: "The items open at first" },
    onExpandedChange: {
      control: false,
      description: "Called with the new list of open items",
    },
    selected: {
      control: false,
      description: "The selected item, to control it",
    },
    defaultSelected: {
      control: "text",
      description: "The item selected at first",
    },
    onSelectedChange: {
      control: false,
      description: "Called with the selected item's id",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The rows' padding and text",
    },
  },
  parameters: { layout: "padded" },
  decorators: [(Story) => <div style={{ maxWidth: "18rem" }}>{Story()}</div>],
} satisfies Meta<typeof Tree>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Files in folders that open and close. */
export const Default: Story = {};

/** Each size sets the items' height, icons and text together. */
export const Sizes: Story = {
  args: { defaultExpanded: ["patterns"] },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <Tree {...args} size={size} label={`Pattern files, ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** `defaultExpanded` opens folders at first. */
export const OpenAtFirst: Story = {
  args: { defaultExpanded: ["patterns"] },
};

/** `defaultSelected` selects an item at first. Open the folders around it as well. */
export const WithASelection: Story = {
  args: { defaultExpanded: ["patterns", "tied"], defaultSelected: "oniko" },
};

/** `className` on the component reaches the rows inside it, here for a gradient pill on the selected one. */
export const CustomClasses: Story = {
  args: {
    defaultSelected: "notes",
    className:
      "max-w-xs **:data-[slot=tree-item-row]:rounded-full [&_[aria-selected=true]>[data-slot=tree-item-row]]:bg-linear-to-r [&_[aria-selected=true]>[data-slot=tree-item-row]]:from-violet-700 [&_[aria-selected=true]>[data-slot=tree-item-row]]:to-fuchsia-700 [&_[aria-selected=true]>[data-slot=tree-item-row]]:text-white [&_[aria-selected=true]>[data-slot=tree-item-row]]:hover:text-white",
  },
};

/** Enter selects an item and a click does too; a disabled item can't be selected. */
export const ActionsEnterAndAPressSelect: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...OpenAtFirst.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith("eleko");
    await expect(
      canvas.getByRole("treeitem", { name: "Eleko" }),
    ).toHaveAttribute("aria-selected", "true");
    await userEvent.click(canvas.getByText("Notes"));
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith("notes");
    await userEvent.click(canvas.getByText("Archive"));
    await expect(args.onSelectedChange).not.toHaveBeenCalledWith("archive");
  },
};

/** One Tab stop: only the item focused last is in the Tab order. */
export const KeyboardStopsOnceInTheTree: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const items = canvas.getAllByRole("treeitem");
    await expect(items.filter((item) => item.tabIndex === 0)).toHaveLength(1);
  },
};

/** Up and Down move through the open items; Right opens then goes in, Left closes then goes up. */
export const KeyboardArrowsMoveOpenAndClose: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...OpenAtFirst.args },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("tree", { name: "Pattern files" }),
    ).toBeInTheDocument();
    const inward =
      document.documentElement.dir === "rtl" ? "{ArrowLeft}" : "{ArrowRight}";
    const outward =
      document.documentElement.dir === "rtl" ? "{ArrowRight}" : "{ArrowLeft}";
    await userEvent.tab();
    const patterns = canvas.getByRole("treeitem", { name: "Patterns" });
    await expect(patterns).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    const tied = canvas.getByRole("treeitem", { name: "Tied and stitched" });
    await expect(tied).toHaveFocus();
    await expect(tied).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard(inward);
    await expect(args.onExpandedChange).toHaveBeenLastCalledWith([
      "patterns",
      "tied",
    ]);
    await expect(tied).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(inward);
    await expect(canvas.getByRole("treeitem", { name: "Oniko" })).toHaveFocus();
    await userEvent.keyboard(outward);
    await expect(tied).toHaveFocus();
    await userEvent.keyboard(outward);
    await expect(tied).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("treeitem", { name: "Oniko" })).toBeNull();
    /* Down skips the items inside a closed folder. */
    canvas.getByRole("treeitem", { name: "Dyes" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("treeitem", { name: "Notes" })).toHaveFocus();
  },
};

/** Home and End jump to the first and last open item, and typing jumps to a label. */
export const KeyboardReachesTheEndsAndFindsALabel: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{End}");
    await expect(
      canvas.getByRole("treeitem", { name: "Archive" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(
      canvas.getByRole("treeitem", { name: "Patterns" }),
    ).toHaveFocus();
    await userEvent.keyboard("n");
    await expect(canvas.getByRole("treeitem", { name: "Notes" })).toHaveFocus();
  },
};

/** In right to left the items indent from the right, and the left arrow opens a folder. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...OpenAtFirst.args },
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const patterns = canvas.getByText("Patterns");
    const eleko = canvas.getByText("Eleko");
    await expect(eleko.getBoundingClientRect().right).toBeLessThan(
      patterns.getBoundingClientRect().right - 8,
    );
    const dyes = canvas.getByRole("treeitem", { name: "Dyes" });
    dyes.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(dyes).toHaveAttribute("aria-expanded", "true");
  },
};
