import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Checkbox } from "@/ui/base/checkbox";
import { ACTION_BAR_PLACEMENTS, ActionBar } from "@/ui/composites/action-bar";
import { SIZES } from "@/lib/utils/scales";

const PATTERNS = ["Eleko", "Oniko", "Alabere", "Olokun"];

const meta = {
  title: "Composites/Feedback/ActionBar",
  component: ActionBar,
  args: {
    count: 2,
    children: <Button>Move to collection</Button>,
  },
  argTypes: {
    count: { control: "number", description: "How many things are selected" },
    total: { control: "number", description: "How many there are in all" },
    children: { control: false, description: "The actions for the selection" },
    onClear: {
      control: false,
      description: "Shows a clear button that calls this",
    },
    placement: {
      control: "inline-radio",
      options: [...ACTION_BAR_PLACEMENTS],
      description: "At the bottom of the window, or in the page's flow",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The bar's padding and text",
    },
    labels: {
      control: false,
      description: "The words the bar shows and reads",
    },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof ActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Two of four patterns selected, with their actions and a clear button. */
export const Default: Story = {
  /* Fixed to the bottom of the page, so the docs page gives it a frame of its own. */
  parameters: { docs: { story: { inline: false, height: "8rem" } } },
};

/** Each size sets the bar's padding and its text. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{size}</p>
          <ActionBar
            {...args}
            size={size}
            placement="inline"
            labels={{ region: `Actions, ${size}` }}
          />
        </div>
      ))}
    </div>
  ),
};

/** In the page's flow, such as above the list it acts on. */
export const Inline: Story = {
  args: { placement: "inline" },
};

/** The total beside the count, a button that clears the selection, and more than one action. */
export const WithATotalAndClear: Story = {
  args: {
    placement: "inline",
    total: 4,
    onClear: fn(),
    children: (
      <>
        <Button size="sm" variant="outline" tone="neutral">
          Move to collection
        </Button>
        <Button size="sm" variant="soft" tone="danger">
          Delete
        </Button>
      </>
    ),
  },
};

/** `className` styles the bar, here as a gradient pill. */
export const CustomClasses: Story = {
  args: {
    placement: "inline",
    className:
      "max-w-md rounded-full border-violet-500 bg-linear-to-r from-violet-500/20 to-fuchsia-500/20 ps-6 [--accent:var(--color-violet-700)] [--accent-strong:var(--color-violet-800)] dark:[--accent:var(--color-violet-400)] dark:[--accent-strong:var(--color-violet-300)]",
  },
};

/** Without `onClear`, there's no clear button. */
export const ActionsClearNeedsOnClear: Story = {
  tags: ["behavior", "!autodocs"],
  args: { onClear: undefined },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByRole("button", { name: "Clear selection" }),
    ).toBeNull();
  },
};

/** The bar shows only while something is selected, and the status says the count as it changes. */
export const AnnouncementsSayTheCountAsItChanges: Story = {
  tags: ["behavior", "!autodocs"],
  args: { ...WithATotalAndClear.args },
  render: function Render(args) {
    const [picked, setPicked] = useState<string[]>([]);
    return (
      <div style={{ display: "grid", gap: "1rem" }}>
        {PATTERNS.map((name) => (
          <Checkbox
            key={name}
            label={name}
            checked={picked.includes(name)}
            onChange={(event) =>
              setPicked(
                event.target.checked
                  ? [...picked, name]
                  : picked.filter((p) => p !== name),
              )
            }
          />
        ))}
        <ActionBar
          {...args}
          count={picked.length}
          total={PATTERNS.length}
          onClear={() => {
            args.onClear?.();
            setPicked([]);
          }}
        />
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.queryByRole("region", { name: "Selection" }),
    ).toBeNull();
    await expect(canvas.getByRole("status")).toHaveTextContent(/^$/);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Eleko" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Olokun" }));
    await expect(
      canvas.getByRole("region", { name: "Selection" }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "2 of 4 selected",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear selection" }),
    );
    await expect(args.onClear).toHaveBeenCalled();
    await expect(
      canvas.queryByRole("region", { name: "Selection" }),
    ).toBeNull();
  },
};

/** In right to left the count sits at the right and the actions at the left. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const count = canvasElement.querySelector('[data-slot="action-bar-count"]');
    const actions = canvasElement.querySelector(
      '[data-slot="action-bar-actions"]',
    );
    await expect(count?.getBoundingClientRect().left ?? 0).toBeGreaterThan(
      actions?.getBoundingClientRect().left ?? 0,
    );
  },
};
