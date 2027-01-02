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
      description:
        "Whether the content shows, when you keep it in state; pass it with `onOpenChange`",
    },
    defaultOpen: {
      control: "boolean",
      description: "Whether the content shows at first, without `open`",
    },
    onOpenChange: {
      control: false,
      description:
        "Called with `true` when the content opens and `false` when it closes",
    },
    hideChevron: {
      control: "boolean",
      description:
        "Hides the chevron after the trigger, for a trigger that already says it opens",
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

/**
 * A press on the trigger opens the content and reports it, and a second press closes it.
 * With `open` in your state, the app can open it from elsewhere on the page.
 * Enter and Space toggle a `<details>` natively; a simulated key doesn't, so this presses
 * with the pointer, and the keys are checked by hand.
 */
export const ActionsOpenAndReport: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
        <Collapsible {...args} />
        <button type="button" onClick={() => setOpen(true)}>
          Open the washing steps
        </button>
        <Collapsible
          trigger="Show the washing steps"
          open={open}
          onOpenChange={setOpen}
        >
          Rinse the cloth until the water runs clear.
        </Collapsible>
      </div>
    );
  },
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
    const held = canvas.getByText("Show the washing steps").closest("details");
    await expect(held).not.toHaveAttribute("open");
    await userEvent.click(
      canvas.getByRole("button", { name: "Open the washing steps" }),
    );
    await waitFor(() => expect(held).toHaveAttribute("open"));
  },
};
