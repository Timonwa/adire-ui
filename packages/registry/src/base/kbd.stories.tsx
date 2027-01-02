import type { Meta, StoryObj } from "@storybook/react-vite";
import { Fragment } from "react";
import {
  DescriptionList,
  DescriptionListItem,
} from "@/ui/base/description-list";
import { Kbd } from "@/ui/base/kbd";

const meta = {
  title: "Base/Display/Kbd",
  component: Kbd,
  args: { children: "Enter" },
  argTypes: {
    children: {
      control: "text",
      description: "The key's name or symbol, such as `Enter` or `⌘`",
    },
    label: {
      control: "text",
      description:
        "What a screen reader says in place of the key's symbol, such as `Command` for ⌘. Leave it out when the key shows a word.",
    },
  },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One key, drawn as a keycap. */
export const Default: Story = {};

/**
 * A list of shortcuts, as an app's help panel shows them. Each one is keycaps inside an
 * outer `<kbd>`, which is how HTML marks a key combination.
 */
export const Shortcuts: Story = {
  render: () => (
    <DescriptionList orientation="horizontal">
      {[
        { action: "Search the patterns", keys: ["Ctrl", "K"] },
        { action: "Save the pattern", keys: ["Ctrl", "S"] },
        { action: "Undo the last change", keys: ["Ctrl", "Z"] },
        { action: "Open the dye chart", keys: ["Ctrl", "Shift", "D"] },
      ].map(({ action, keys }) => (
        <DescriptionListItem
          key={action}
          term={action}
          className="items-center"
        >
          <kbd className="inline-flex gap-1">
            {keys.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </kbd>
        </DescriptionListItem>
      ))}
    </DescriptionList>
  ),
};

/** Symbols in place of names. `label` is what a screen reader says for each, shown here beside it. */
export const KeySymbols: Story = {
  render: () => (
    <div className="grid w-fit grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3">
      {[
        { symbol: "⌘", label: "Command" },
        { symbol: "⌥", label: "Option" },
        { symbol: "⇧", label: "Shift" },
        { symbol: "↵", label: "Return" },
        { symbol: "⌫", label: "Delete" },
      ].map(({ symbol, label }) => (
        <Fragment key={label}>
          <Kbd label={label}>{symbol}</Kbd>
          <span aria-hidden="true" className="text-sm text-muted">
            {label}
          </span>
        </Fragment>
      ))}
    </div>
  ),
};

/** `className` styles the key, here with a dark keycap. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-lg border border-b-4 border-slate-500 bg-slate-800 px-3 py-1.5 text-base text-white",
  },
};
