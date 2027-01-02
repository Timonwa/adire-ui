import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { PasswordInput } from "@/ui/composites/password-input";
import { FIELD_VARIANTS, SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Forms/PasswordInput",
  component: PasswordInput,
  args: {
    label: "Password",
    onChange: fn(),
    onVisibleChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The visible label above the field; leave it out only with `aria-label`",
    },
    hint: {
      control: "text",
      description:
        "A short note at the end of the label's row, such as Optional, read as part of the description",
    },
    description: {
      control: "text",
      description:
        "A description under the field, read with it through `aria-describedby`",
    },
    error: {
      control: "text",
      description:
        "An error message under the description; sets `aria-invalid` and the danger border",
    },
    variant: {
      control: "inline-radio",
      options: [...FIELD_VARIANTS],
      description: "How the field is painted: with a border, or as a soft tint",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description:
        "The field's height, padding, and text size, on the same steps as Input",
    },
    loading: {
      control: "boolean",
      description:
        "Marks the field busy; the toggle shows a spinner and ignores presses",
    },
    toggleLabel: {
      control: "text",
      description:
        "The toggle's accessible name, which stays the same when pressed",
    },
    disabled: {
      control: "boolean",
      description: "Disables the field and the toggle together",
    },
    visible: {
      control: false,
      description: "Whether the password shows as text, to control it",
    },
    defaultVisible: {
      control: "boolean",
      description: "Whether the password starts out shown",
    },
    onVisibleChange: {
      control: false,
      description:
        "Called when the toggle is pressed, with `true` to show the password",
    },
    required: {
      control: "boolean",
      description:
        "Sets the native `required` attribute and adds an asterisk to the label",
    },
  },
  render: (args) => (
    <div style={{ width: "20rem" }}>
      <PasswordInput {...args} />
    </div>
  ),
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/* Checks the password when the reader leaves the field, as a sign-up form checking it
   against known leaks might. */
function CheckedOnLeave() {
  const [loading, setLoading] = useState(false);
  return (
    <div style={{ width: "20rem" }}>
      <PasswordInput
        label="Password"
        loading={loading}
        onBlur={() => setLoading(true)}
      />
    </div>
  );
}

/** A hidden password, with a button that shows it and hides it again. */
export const Default: Story = {};

/** Each look: a border, or a tint with no border. */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.25rem", width: "20rem" }}>
      {FIELD_VARIANTS.map((variant) => (
        <PasswordInput
          {...args}
          key={variant}
          variant={variant}
          label={variant}
        />
      ))}
    </div>
  ),
};

/** Each size sets the height, the text, and the button together. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", width: "20rem" }}>
      {SIZES.map((size) => (
        <PasswordInput {...args} key={size} size={size} label={size} />
      ))}
    </div>
  ),
};

/** Starts out shown, such as on a page where the reader sets a new password alone. */
export const StartsVisible: Story = {
  args: { defaultVisible: true, defaultValue: "indigo cloth" },
};

/** A short note at the end of the label's row, such as whether the field is optional. */
export const WithHint: Story = {
  args: { hint: "Optional" },
};

/** The rule, said before the reader types. */
export const WithDescription: Story = {
  args: { description: "At least 8 characters, with a number." },
};

/** A field with no visible label, named through `aria-label`. */
export const WithoutAVisibleLabel: Story = {
  args: { label: undefined, "aria-label": "Passcode" },
};

/** A second field to type the password again, as when signing up. */
export const WithConfirmation: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", width: "20rem" }}>
      <PasswordInput
        {...args}
        label="Password"
        autoComplete="new-password"
        description="At least 8 characters, with a number."
      />
      <PasswordInput
        {...args}
        label="Confirm password"
        autoComplete="new-password"
      />
    </div>
  ),
};

/** Required on the control, which is what assistive tech reports. */
export const Required: Story = {
  args: { required: true },
};

/** The message reaches the field as its description, and the field is marked invalid. */
export const WithError: Story = {
  args: { error: "That password is too short.", defaultValue: "abc" },
};

/** While the password is checked, the field says it's busy and the button shows a spinner. */
export const Loading: Story = {
  args: { loading: true, defaultValue: "correct horse" },
};

/** Field and toggle disabled together. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "locked" },
};

/** `className` styles the field, here with a line under the text in place of the box. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-none border-0 border-b-2 border-violet-500 bg-transparent px-0",
  },
};

/** A controlled toggle reports the press and waits for `visible`, so the app can hide the password again. */
export const ActionsYourAppCanShowAndHideIt: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render(args) {
    const [visible, setVisible] = useState(false);
    return (
      <div style={{ display: "grid", gap: "0.5rem", width: "20rem" }}>
        <PasswordInput
          {...args}
          visible={visible}
          onVisibleChange={(next) => {
            args.onVisibleChange?.(next);
            setVisible(next);
          }}
        />
        <button type="button" onClick={() => setVisible(false)}>
          Hide it again
        </button>
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Password");
    const toggle = canvas.getByRole("button", { name: "Show password" });
    await userEvent.click(toggle);
    await expect(args.onVisibleChange).toHaveBeenCalledWith(true);
    await expect(field).toHaveAttribute("type", "text");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    /* The app's own control hides it, and the toggle follows. */
    await userEvent.click(
      canvas.getByRole("button", { name: "Hide it again" }),
    );
    await expect(field).toHaveAttribute("type", "password");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(args.onVisibleChange).toHaveBeenCalledTimes(1);
  },
};

/**
 * Loading starting while the toggle has focus keeps focus on it: the toggle stays and
 * shows the spinner, rather than unmounting and dropping focus to the page.
 */
export const FocusStaysWhenLoadingStarts: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => <CheckedOnLeave />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("indigo");
    await userEvent.tab();
    const field = canvas.getByLabelText("Password");
    await expect(field).toHaveAttribute("aria-busy", "true");
    const toggle = canvas.getByRole("button", { name: "Show password" });
    await expect(toggle).toHaveFocus();
    await expect(toggle).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard(" ");
    await expect(field).toHaveAttribute("type", "password");
  },
};
