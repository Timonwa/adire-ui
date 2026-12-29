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
    total: 4,
    placement: "inline",
    size: "md",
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
export const Default: Story = {};

/** Floating at the bottom of the window, over the page. */
export const Floating: Story = {
  args: { placement: "floating" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** The bar shows only while something is selected, and the status says the count as it changes. */
export const ShowsWithASelection: Story = {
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

/** Without `onClear`, there's no clear button. */
export const ClearOnlyWithOnClear: Story = {
  args: { onClear: undefined },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByRole("button", { name: "Clear selection" }),
    ).toBeNull();
  },
};

/** In right to left the count sits at the right and the actions at the left. */
export const RightToLeft: Story = {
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
