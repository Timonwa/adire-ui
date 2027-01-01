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
  args: { variant: "outline" },
  render: (args) => (
    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{ display: "grid", gap: "0.375rem", justifyItems: "center" }}
        >
          <p className="text-sm text-muted">{size}</p>
          <CloseButton {...args} size={size} label={`Close, ${size}`} />
        </div>
      ))}
    </div>
  ),
};

/** A label that says what closes, for a page with more than one panel open. */
export const WithYourOwnLabel: Story = {
  args: { label: "Close the price list" },
};

/** Your own icon in place of the ✕, here an arrow for a panel that slides away to the side. */
export const WithYourOwnIcon: Story = {
  args: {
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="rtl:-scale-x-100"
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    ),
  },
};

/** `className` styles the button, here with a gradient circle. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-full bg-linear-to-r from-violet-700 to-fuchsia-700 text-white hover:text-white",
  },
};

/** Tab reaches it, it's named "Close", and Enter presses it. */
export const KeyboardPresses: Story = {
  tags: ["behavior", "!autodocs"],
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
export const FormsAreNotSent: Story = {
  tags: ["behavior", "!autodocs"],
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
