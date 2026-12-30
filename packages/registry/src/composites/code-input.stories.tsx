import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { CODE_INPUT_TYPES, CodeInput } from "@/ui/composites/code-input";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Forms/CodeInput",
  component: CodeInput,
  args: {
    label: "Verification code",
    onValueChange: fn(),
    onComplete: fn(),
  },
  argTypes: {
    label: { control: "text", description: "The group's name above the boxes" },
    hideLabel: {
      control: "boolean",
      description: "Hides the label but keeps it as the group's name",
    },
    length: { control: "number", description: "How many boxes" },
    type: {
      control: "inline-radio",
      options: [...CODE_INPUT_TYPES],
      description: "Which characters the boxes take",
    },
    value: { control: false, description: "The code, to control the boxes" },
    defaultValue: { control: "text", description: "The code shown at first" },
    onValueChange: {
      control: false,
      description: "Called with the code so far",
    },
    onComplete: {
      control: false,
      description: "Called with the whole code when the last box fills",
    },
    name: { control: "text", description: "The name the code submits under" },
    mask: { control: "boolean", description: "Shows each character as a dot" },
    description: { control: "text", description: "A hint under the boxes" },
    error: { control: "text", description: "An error message under the hint" },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Each box's size and text",
    },
    disabled: { control: "boolean", description: "Turns off every box" },
    autoFocus: {
      control: "boolean",
      description: "Focuses the first box on first render",
    },
    labels: { control: false, description: "The boxes' names" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof CodeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Six boxes for a code sent by text message. */
export const Default: Story = {};

/** Each look: an outline, or a tint with a line along the bottom. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <CodeInput
          {...args}
          key={variant}
          variant={variant}
          label={variant}
          length={4}
        />
      ))}
    </div>
  ),
};

/** Each size sets the boxes and the text together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {SIZES.map((size) => (
        <CodeInput key={size} {...args} label={size} size={size} length={4} />
      ))}
    </div>
  ),
};

/** Letters and digits, for a code such as a pickup reference. */
export const Alphanumeric: Story = {
  args: { label: "Pickup reference", type: "alphanumeric", length: 5 },
};

/** A four-digit PIN, each digit shown as a dot. */
export const MaskedPin: Story = {
  args: { label: "Stall PIN", length: 4, mask: true, defaultValue: "73" },
};

/** A hint under the boxes, such as where the code was sent. */
export const WithDescription: Story = {
  args: { description: "We sent a code to the number ending in 4821." },
};

/** An error under the boxes, which marks every box invalid. */
export const WithError: Story = {
  args: {
    defaultValue: "482193",
    error: "That code has expired. Ask for a new one.",
  },
};

/** Boxes the reader can't change. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "4821" },
};

/** `className` styles the box around the label, the boxes and the hints. */
export const CustomClasses: Story = {
  args: { className: "w-fit rounded-md bg-bg-subtle p-4" },
};

/** Typing moves to the next box, drops letters in a numeric code, and the last box reports the whole code once. */
export const ActionsTypingAdvancesAndReportsTheCode: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole("textbox", { name: "Character 1 of 6" });
    await expect(first).toHaveAttribute("autocomplete", "one-time-code");
    await expect(
      canvas.getByRole("textbox", { name: "Character 2 of 6" }),
    ).toHaveAttribute("autocomplete", "off");
    await userEvent.click(first);
    await userEvent.keyboard("4a8");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("48");
    await expect(
      canvas.getByRole("textbox", { name: "Character 3 of 6" }),
    ).toHaveFocus();
    await expect(args.onComplete).not.toHaveBeenCalled();
    await userEvent.keyboard("2193");
    await expect(args.onComplete).toHaveBeenCalledTimes(1);
    await expect(args.onComplete).toHaveBeenCalledWith("482193");
  },
};

/** A pasted code spreads across the boxes, dropping spaces and dashes. */
export const ActionsPasteFillsEveryBox: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("textbox", { name: "Character 1 of 6" }),
    );
    await userEvent.paste("482-193");
    await expect(args.onComplete).toHaveBeenCalledWith("482193");
    await expect(
      canvas.getByRole("textbox", { name: "Character 6 of 6" }),
    ).toHaveValue("3");
  },
};

/** Backspace in an empty box clears the one before and moves back to it. */
export const KeyboardBackspaceWalksBack: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultValue: "482" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const fourth = canvas.getByRole("textbox", { name: "Character 4 of 6" });
    await userEvent.click(fourth);
    await expect(fourth).toHaveFocus();
    await userEvent.keyboard("{Backspace}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("48");
    await expect(
      canvas.getByRole("textbox", { name: "Character 3 of 6" }),
    ).toHaveFocus();
  },
};

/** A click on a later empty box lands on the first empty one, so the code has no gaps. */
export const FocusGoesToTheFirstEmptyBox: Story = {
  tags: ["behavior", "!autodocs"],
  args: { defaultValue: "48" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("textbox", { name: "Character 6 of 6" }),
    );
    await expect(
      canvas.getByRole("textbox", { name: "Character 3 of 6" }),
    ).toHaveFocus();
  },
};

/** The whole code submits under `name`. */
export const FormsSendTheCode: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(String(new FormData(event.currentTarget).get("code")));
        }}
      >
        <CodeInput {...args} name="code" defaultValue="482193" />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Send" }));
    await expect(canvasElement.querySelector("output")).toHaveTextContent(
      /^482193$/,
    );
  },
};

/** In right to left the label starts at the right, but the boxes still read left to right, as codes do. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole("textbox", { name: "Character 1 of 6" });
    const second = canvas.getByRole("textbox", { name: "Character 2 of 6" });
    await expect(first.getBoundingClientRect().left).toBeLessThan(
      second.getBoundingClientRect().left,
    );
    const label = canvas.getByText("Verification code");
    await expect(label.getBoundingClientRect().right).toBeCloseTo(
      canvasElement
        .querySelector('[data-slot="code-input"]')
        ?.getBoundingClientRect().right ?? 0,
      0,
    );
  },
};
