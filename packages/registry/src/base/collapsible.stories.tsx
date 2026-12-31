import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Collapsible } from "@/ui/base/collapsible";
import { List, ListItem } from "@/ui/base/list";

const meta = {
  title: "Base/Disclosure/Collapsible",
  component: Collapsible,
  args: {
    trigger: "Show the dyeing steps",
    onOpenChange: fn(),
    children: (
      <List marker="decimal">
        <ListItem>Draw the pattern in cassava paste.</ListItem>
        <ListItem>Dip the cloth in indigo four times.</ListItem>
        <ListItem>Wash the paste out and dry the cloth in the sun.</ListItem>
      </List>
    ),
  },
  argTypes: {
    trigger: {
      control: "text",
      description: "What the reader presses to show or hide the content",
    },
    open: {
      control: false,
      description: "Whether the content shows, when you keep it in state",
    },
    defaultOpen: {
      control: "boolean",
      description: "Whether the content shows at first",
    },
    onOpenChange: {
      control: false,
      description: "Called when the content opens or closes",
    },
    hideChevron: {
      control: "boolean",
      description: "Hides the chevron after the trigger",
    },
    children: {
      control: false,
      description: "The content that shows and hides",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One section that shows and hides its content, closed at first. */
export const Default: Story = {};

/** Open at first, for content most readers want but some will hide. */
export const OpenAtFirst: Story = {
  args: { defaultOpen: true },
};

/** No chevron, for a trigger whose words already say it opens. */
export const WithoutTheChevron: Story = {
  args: { trigger: "Show more", hideChevron: true },
};

/** `className` styles the whole panel, and reaches the trigger and the content inside it. */
export const CustomClasses: Story = {
  args: {
    defaultOpen: true,
    className:
      "max-w-md overflow-hidden rounded-2xl bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 **:data-[slot=collapsible-trigger]:ms-0 **:data-[slot=collapsible-trigger]:flex **:data-[slot=collapsible-trigger]:justify-between **:data-[slot=collapsible-trigger]:rounded-none **:data-[slot=collapsible-trigger]:px-4 **:data-[slot=collapsible-trigger]:py-3 **:data-[slot=collapsible-trigger]:bg-linear-to-r **:data-[slot=collapsible-trigger]:from-violet-700 **:data-[slot=collapsible-trigger]:to-fuchsia-700 **:data-[slot=collapsible-trigger]:text-white **:data-[slot=collapsible-trigger]:hover:text-white **:data-[slot=collapsible-content]:p-4",
  },
};

/** Kept in your state, such as to open it from a link elsewhere on the page. */
export const ActionsLetTheAppKeepTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
        <button type="button" onClick={() => setOpen(true)}>
          Open the steps
        </button>
        <Collapsible
          {...args}
          open={open}
          onOpenChange={(next) => {
            args.onOpenChange?.(next);
            setOpen(next);
          }}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const details = canvasElement.querySelector("details");
    await expect(details).not.toHaveAttribute("open");
    await userEvent.click(
      canvas.getByRole("button", { name: "Open the steps" }),
    );
    await waitFor(() => expect(details).toHaveAttribute("open"));
    await userEvent.click(canvas.getByText("Show the dyeing steps"));
    await waitFor(() => expect(details).not.toHaveAttribute("open"));
  },
};

/**
 * A press on the trigger opens the content and reports it, and a second press closes it.
 * Enter and Space toggle a `<details>` natively; a simulated key doesn't, so this presses
 * with the pointer, and the keys are checked by hand.
 */
export const ActionsOpenAndReport: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const details = canvasElement.querySelector("details");
    const trigger = canvas.getByText("Show the dyeing steps");
    await expect(details).not.toHaveAttribute("open");
    await expect(canvas.getByText(/cassava paste/)).not.toBeVisible();
    await userEvent.click(trigger);
    await expect(details).toHaveAttribute("open");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(trigger);
    await expect(details).not.toHaveAttribute("open");
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
};

/** In right to left the chevron sits at the trigger's left, after its words. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByText("Show the dyeing steps");
    const chevron = trigger.querySelector("svg");
    await expect(chevron).not.toBeNull();
    const words = document.createRange();
    words.selectNodeContents(trigger.firstChild as Node);
    await expect(
      (chevron as SVGElement).getBoundingClientRect().right,
    ).toBeLessThanOrEqual(words.getBoundingClientRect().left + 1);
  },
};
