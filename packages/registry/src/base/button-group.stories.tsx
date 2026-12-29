import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { BUTTON_GROUP_ORIENTATIONS, ButtonGroup } from "@/ui/base/button-group";

const meta = {
  title: "Base/Forms/ButtonGroup",
  component: ButtonGroup,
  args: { label: "Pattern view", orientation: "horizontal" },
  argTypes: {
    label: {
      control: "text",
      description: "Names the group for screen readers; it isn't shown",
    },
    attached: {
      control: "boolean",
      description: "Joins the buttons into one shape, sharing their edges",
    },
    orientation: {
      control: "inline-radio",
      options: [...BUTTON_GROUP_ORIENTATIONS],
      description: "Whether the buttons sit in a row or a column",
    },
  },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="outline">Grid</Button>
      <Button variant="outline">List</Button>
      <Button variant="outline">Map</Button>
    </ButtonGroup>
  ),
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Related buttons, spaced apart in a row. */
export const Default: Story = {};

/** Joined into one shape, sharing their edges. */
export const Attached: Story = {
  args: { attached: true },
};

/** In a column. */
export const Vertical: Story = {
  args: { orientation: "vertical", attached: true },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** It's a named group, and each button keeps its own Tab stop. */
export const NamedGroupOfTabStops: Story = {
  args: { attached: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Pattern view" }),
    ).toBeVisible();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Grid" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "List" })).toHaveFocus();
  },
};

/** Attached buttons lose the corners they share; the outer corners stay, unlike spaced buttons. */
export const AttachedSharesCorners: Story = {
  args: { attached: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = getComputedStyle(canvas.getByRole("button", { name: "Grid" }));
    const list = getComputedStyle(canvas.getByRole("button", { name: "List" }));
    const inlineEnd = document.documentElement.dir === "rtl" ? "Left" : "Right";
    const inlineStart = inlineEnd === "Right" ? "Left" : "Right";
    await expect(grid[`borderTop${inlineEnd}Radius`]).toBe("0px");
    await expect(grid[`borderTop${inlineStart}Radius`]).not.toBe("0px");
    await expect(list[`borderTop${inlineStart}Radius`]).toBe("0px");
  },
};

/** In right to left the row starts at the right, and the outer corners follow it. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  args: { attached: true },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const grid = canvas.getByRole("button", { name: "Grid" });
    const list = canvas.getByRole("button", { name: "List" });
    await expect(grid.getBoundingClientRect().left).toBeGreaterThan(
      list.getBoundingClientRect().left,
    );
    await expect(getComputedStyle(grid).borderTopRightRadius).not.toBe("0px");
    await expect(getComputedStyle(grid).borderTopLeftRadius).toBe("0px");
  },
};
