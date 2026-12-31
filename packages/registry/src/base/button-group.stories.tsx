import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button, INTERACTIVE_VARIANTS } from "@/ui/base/button";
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

/**
 * Joined into one shape with `attached`, in each `variant`. Space `ghost` and `link`
 * apart in place of joining them, since they have no edge to share.
 */
export const Variants: Story = {
  args: { attached: true },
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      {INTERACTIVE_VARIANTS.map((variant) => (
        <div key={variant} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">{variant}</p>
          <ButtonGroup {...args} label={`Pattern view, ${variant}`}>
            <Button variant={variant}>Grid</Button>
            <Button variant={variant}>List</Button>
            <Button variant={variant}>Map</Button>
          </ButtonGroup>
        </div>
      ))}
    </div>
  ),
};

/** Joined in a column, with `orientation="vertical"` and `attached`, in each `variant`. */
export const Vertical: Story = {
  args: { orientation: "vertical", attached: true },
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      {INTERACTIVE_VARIANTS.map((variant) => (
        <div
          key={variant}
          style={{ display: "grid", gap: "0.375rem", alignContent: "start" }}
        >
          <p className="font-semibold text-muted">{variant}</p>
          <ButtonGroup {...args} label={`Pattern view, ${variant}`}>
            <Button variant={variant}>Grid</Button>
            <Button variant={variant}>List</Button>
            <Button variant={variant}>Map</Button>
          </ButtonGroup>
        </div>
      ))}
    </div>
  ),
};

/** `className` on the component reaches the buttons inside it, here for a gradient. */
export const CustomClasses: Story = {
  args: {
    className:
      "*:border-violet-500 *:bg-linear-to-r *:from-violet-700 *:to-fuchsia-700 *:text-white *:hover:text-white",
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

/** A line parts joined buttons: bordered ones share a border, filled ones leave a gap and drop their shadows. */
export const LayoutAttachedButtonsStayApart: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <>
      {BUTTON_GROUP_ORIENTATIONS.flatMap((orientation) =>
        INTERACTIVE_VARIANTS.map((variant) => (
          <ButtonGroup
            key={`${orientation} ${variant}`}
            attached
            orientation={orientation}
            label={`${orientation} ${variant}`}
          >
            <Button variant={variant}>Grid</Button>
            <Button variant={variant}>List</Button>
          </ButtonGroup>
        )),
      )}
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const isRtl = document.documentElement.dir === "rtl";
    for (const orientation of BUTTON_GROUP_ORIENTATIONS) {
      for (const variant of INTERACTIVE_VARIANTS) {
        const group = within(
          canvas.getByRole("group", { name: `${orientation} ${variant}` }),
        );
        const grid = group.getByRole("button", { name: "Grid" });
        const list = group.getByRole("button", { name: "List" });
        const a = grid.getBoundingClientRect();
        const b = list.getBoundingClientRect();
        const horizontalGap = isRtl ? a.left - b.right : b.left - a.right;
        const gap =
          orientation === "vertical" ? b.top - a.bottom : horizontalGap;
        const isBordered = variant === "surface" || variant === "outline";
        await expect(gap).toBeCloseTo(isBordered ? -1 : 1, 1);
        /* No shadow, or only the see-through layers Tailwind CSS leaves in its place. */
        await expect(getComputedStyle(list).boxShadow).toMatch(
          /^(none|(rgba\(0, 0, 0, 0\) 0px 0px 0px 0px(, )?)+)$/,
        );
      }
    }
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
