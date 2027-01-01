import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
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
        "The field's height, padding and text size, on the same steps as Input",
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
      description: "Called with whether the password shows after a press",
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

/** Each size sets the height, the text and the button together. */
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

/** The field is named by its label alone, and the hint is read as its description. */
export const NamesLeaveOutTheHint: Story = {
  ...WithHint,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Password");
    await expect(field).toHaveAccessibleName("Password");
    await expect(field).toHaveAccessibleDescription("Optional");
  },
};

/** Named by `aria-label` alone, the field still shows its error and is marked invalid. */
export const NamesTheErrorWithoutAVisibleLabel: Story = {
  tags: ["behavior", "!autodocs"],
  args: {
    label: undefined,
    "aria-label": "Passcode",
    error: "That password is too short.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Passcode")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    /* Described, not live: the app moves focus to the field on submit (#142). */
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.getByText("That password is too short.")).toBeVisible();
  },
};

/** The description is read with the field. */
export const NamesReadTheDescription: Story = {
  ...WithDescription,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Password")).toHaveAccessibleDescription(
      "At least 8 characters, with a number.",
    );
  },
};

/** The field takes its name from `aria-label`. */
export const NamesItWithoutAVisibleLabel: Story = {
  ...WithoutAVisibleLabel,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Passcode")).toBeVisible();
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
    await userEvent.click(
      canvas.getByRole("button", { name: "Show password" }),
    );
    await expect(args.onVisibleChange).toHaveBeenCalledWith(true);
    await expect(field).toHaveAttribute("type", "text");
    /* The app's own control hides it, and the toggle follows. */
    await userEvent.click(
      canvas.getByRole("button", { name: "Hide it again" }),
    );
    await expect(field).toHaveAttribute("type", "password");
    await expect(
      canvas.getByRole("button", { name: "Show password" }),
    ).toHaveAttribute("aria-pressed", "false");
    await expect(args.onVisibleChange).toHaveBeenCalledTimes(1);
  },
};

/** Typing tells the app, and the button shows the password and hides it again. */
export const ActionsShowAndHideThePassword: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Password");
    await userEvent.type(field, "correct horse");
    await expect(field).toHaveAttribute("type", "password");
    await expect(args.onChange).toHaveBeenCalled();
    const toggle = canvas.getByRole("button", { name: "Show password" });
    await userEvent.click(toggle);
    await expect(field).toHaveAttribute("type", "text");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(toggle);
    await expect(field).toHaveAttribute("type", "password");
  },
};

/** Tab reaches the field, then the toggle; Space reveals what was typed. */
export const KeyboardShowsThePassword: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const field = canvas.getByLabelText("Password");
    await expect(field).toHaveFocus();
    await userEvent.keyboard("secret");
    await userEvent.tab();
    const toggle = canvas.getByRole("button", { name: "Show password" });
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(field).toHaveAttribute("type", "text");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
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

/** An error that appears leaves the field alone, so its focus stays, even with no label. */
export const FocusStaysWhenAnErrorAppears: Story = {
  tags: ["behavior", "!autodocs"],
  args: { label: undefined, "aria-label": "Indigo" },
  render: function Render(args) {
    const [error, setError] = useState<string>();
    return (
      <PasswordInput
        {...args}
        error={error}
        onFocus={() => setError("Check this one.")}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByLabelText("Indigo");
    await userEvent.tab();
    await waitFor(() =>
      expect(within(canvasElement).getByLabelText("Indigo")).toBeInvalid(),
    );
    await expect(field).toHaveFocus();
    await userEvent.type(field, "indigo");
    await expect(field).toHaveValue("indigo");
  },
};

/** The password starts out shown, with the button announced as pressed. */
export const StatesStartsVisible: Story = {
  ...StartsVisible,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Password")).toHaveAttribute(
      "type",
      "text",
    );
    await expect(
      canvas.getByRole("button", { name: "Show password" }),
    ).toHaveAttribute("aria-pressed", "true");
  },
};

/** The field is marked invalid and the message shows, without being announced as an alert. */
export const StatesErrorMarksTheField: Story = {
  ...WithError,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Password")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    /* Described, not live: the app moves focus to the field on submit (#142). */
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.getByText("That password is too short.")).toBeVisible();
  },
};

/** While it loads, the field is busy and pressing the button doesn't show the password. The button can still take focus. */
export const StatesLoadingKeepsThePasswordHidden: Story = {
  ...Loading,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Password");
    await expect(field).toHaveAttribute("aria-busy", "true");
    const toggle = canvas.getByRole("button", { name: "Show password" });
    await expect(toggle).toHaveAttribute("aria-disabled", "true");
    await expect(toggle).not.toBeDisabled();
    await userEvent.click(toggle);
    await expect(field).toHaveAttribute("type", "password");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
  },
};

/** The field and its button are disabled together. */
export const StatesDisabledCoversTheButton: Story = {
  ...Disabled,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Password")).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Show password" }),
    ).toBeDisabled();
  },
};

/** The field itself is required. */
export const FormsRequiredIsOnTheField: Story = {
  ...Required,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText(/Password/)).toBeRequired();
  },
};

/** At every size, a long password stops before the button. */
export const LayoutTextStopsBeforeTheButton: Story = {
  ...Sizes,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const isRtl = document.documentElement.dir === "rtl";
    const buttons = canvas.getAllByRole("button");
    for (const [index, size] of SIZES.entries()) {
      const field = canvas.getByLabelText(size);
      const box = field.getBoundingClientRect();
      const button = buttons[index]?.getBoundingClientRect();
      const buttonStart = isRtl
        ? (button?.right ?? Infinity) - box.left
        : box.right - (button?.left ?? 0);
      /* A long password stops before the button, never under it. */
      await expect(
        parseFloat(getComputedStyle(field).paddingInlineEnd),
      ).toBeGreaterThanOrEqual(buttonStart);
    }
  },
};

/** In right to left the label starts at the right and the toggle sits at the field's left end. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Password").getBoundingClientRect();
    const middle = field.left + field.width / 2;
    const toggle = canvas.getByRole("button", { name: "Show password" });
    await expect(toggle.getBoundingClientRect().right).toBeLessThan(middle);
    const label = document.createRange();
    label.selectNodeContents(canvas.getByText("Password"));
    await expect(label.getBoundingClientRect().right).toBeCloseTo(
      field.right,
      0,
    );
  },
};
