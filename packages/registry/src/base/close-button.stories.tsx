import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { CloseButton } from "@/ui/base/close-button";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/CloseButton",
  component: CloseButton,
  args: { onClick: fn() },
  argTypes: {
    label: {
      control: "text",
      description:
        "The button's accessible name, such as a translation of `Close`",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "The square's side and the icon's size together",
    },
    icon: { control: false, description: "The icon, in place of the ✕" },
    onClick: {
      control: false,
      description: "Called when the button is pressed",
    },
  },
} satisfies Meta<typeof CloseButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The ✕ button that closes a panel, named "Close". */
export const Default: Story = {};

/** Each size, matching IconButton's steps. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <CloseButton
          {...args}
          key={size}
          size={size}
          label={`Close, ${size}`}
        />
      ))}
    </div>
  ),
};

/** A label that says what closes, for a page with more than one panel open. */
export const SpecificLabel: Story = {
  args: { label: "Close the price list" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Tab reaches it, it's named "Close", and Enter presses it. */
export const KeyboardCloses: Story = {
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "Close" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/** It never submits a form it sits in, since its type is "button". */
export const DoesNotSubmit: Story = {
  render: () => (
    <form
      aria-label="Order"
      onSubmit={(event) => {
        event.preventDefault();
        event.currentTarget.dataset.submitted = "true";
      }}
    >
      <CloseButton />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Close" });
    await expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    await expect(canvas.getByRole("form")).not.toHaveAttribute(
      "data-submitted",
    );
  },
};

/** In right to left the button keeps its ✕; placed at the end of a row, it sits at the left. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        width: "16rem",
      }}
    >
      <span>Price list</span>
      <CloseButton {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Close" });
    await expect(button.getBoundingClientRect().right).toBeLessThan(
      canvas.getByText("Price list").getBoundingClientRect().left,
    );
  },
};
