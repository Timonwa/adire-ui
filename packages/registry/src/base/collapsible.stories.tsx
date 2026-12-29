import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Collapsible } from "@/ui/base/collapsible";

const meta = {
  title: "Base/Disclosure/Collapsible",
  component: Collapsible,
  args: {
    trigger: "Show the dyeing steps",
    defaultOpen: false,
    hideChevron: false,
    onOpenChange: fn(),
    children: (
      <ol className="list-decimal space-y-1 ps-5">
        <li>Draw the pattern in cassava paste.</li>
        <li>Dip the cloth in indigo four times.</li>
        <li>Wash the paste out and dry the cloth in the sun.</li>
      </ol>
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

/** Kept in your state, such as to open it from a link elsewhere on the page. */
export const Controlled: Story = {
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
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * A press on the trigger opens the content and reports it, and a second press closes it.
 * Enter and Space toggle a `<details>` natively; a simulated key doesn't, so this presses
 * with the pointer, and the keys are checked by hand.
 */
export const OpensAndReports: Story = {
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
