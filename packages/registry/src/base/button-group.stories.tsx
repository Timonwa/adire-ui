import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { BUTTON_GROUP_ORIENTATIONS, ButtonGroup } from "@/ui/base/button-group";

const meta = {
  title: "Base/Forms/ButtonGroup",
  component: ButtonGroup,
  args: { label: "Pattern view" },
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
export const Default: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>Grid</Button>
      <Button>List</Button>
      <Button>Map</Button>
    </ButtonGroup>
  ),
};

/** Joined into one shape, sharing their edges. */
export const Attached: Story = {
  args: { attached: true },
};

/** In a column. */
export const Vertical: Story = {
  args: { orientation: "vertical", attached: true },
};

/** `className` styles the group, here with a rounded tray behind the buttons. */
export const CustomClasses: Story = {
  args: {
    className:
      "w-fit rounded-full bg-violet-500/15 p-1.5 *:rounded-full [--accent:var(--color-violet-600)] dark:[--accent:var(--color-violet-400)] [--accent-text:var(--color-violet-700)] dark:[--accent-text:var(--color-violet-300)]",
  },
};

/** It's a named group, and each button keeps its own Tab stop. */
export const KeyboardStopsAtEachButton: Story = {
  tags: ["behavior", "!autodocs"],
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
export const LayoutAttachedButtonsShareCorners: Story = {
  tags: ["behavior", "!autodocs"],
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
  tags: ["behavior", "!autodocs"],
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
