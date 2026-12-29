import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { PasswordInput } from "@/ui/composites/password-input";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Composites/Forms/PasswordInput",
  component: PasswordInput,
  args: {
    label: "Password",
    placeholder: "Enter your password",
    autoComplete: "current-password",
    size: "md",
    onChange: fn(),
    onVisibleChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description:
        "The visible label above the field; leave it out only with `aria-label`",
    },
    description: {
      control: "text",
      description:
        "A hint under the field, read with it through `aria-describedby`",
    },
    error: {
      control: "text",
      description:
        "An error message under the hint; sets `aria-invalid` and the danger border",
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

/** Hidden by default; the toggle reveals it, reports itself pressed, and hides it again. */
export const Default: Story = {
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

/** The rule stated up front, reaching the field as its description. */
export const WithDescription: Story = {
  args: { description: "At least 8 characters, with a number." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Password")).toHaveAccessibleDescription(
      "At least 8 characters, with a number.",
    );
  },
};

/** The message reaches the field as its description, and the field is marked invalid. */
export const WithError: Story = {
  args: { error: "That password is too short.", defaultValue: "abc" },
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

/**
 * Being checked: the field says it is busy, and the toggle shows a spinner and waits,
 * still focusable but refusing a press.
 */
export const Loading: Story = {
  args: { loading: true, defaultValue: "correct horse" },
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

/** Starts out shown, such as on a page where the reader sets a new password alone. */
export const StartsVisible: Story = {
  args: { defaultVisible: true, defaultValue: "indigo cloth" },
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

/** Required on the control, which is what assistive tech reports. */
export const Required: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText(/Password/)).toBeRequired();
  },
};

/** Field and toggle disabled together. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "locked" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Password")).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Show password" }),
    ).toBeDisabled();
  },
};

/** Every height on the ladder; the toggle steps with it. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", width: "20rem" }}>
      {SIZES.map((size) => (
        <PasswordInput
          {...args}
          key={size}
          size={size}
          label={`Size ${size}`}
        />
      ))}
    </div>
  ),
};

/** A sign-up form: two fields, the second confirming the first. */
export const SignUpPair: Story = {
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

/** A field with no visible label, named through `aria-label`. */
export const NamedByAriaLabel: Story = {
  args: { label: undefined, "aria-label": "Passcode" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Passcode")).toBeVisible();
  },
};

/** Named by aria-label alone, it still shows its error and is marked invalid. */
export const ErrorWithoutAVisibleLabel: Story = {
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

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Tab reaches the field, then the toggle; Space reveals what was typed. */
export const RevealsByKeyboard: Story = {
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

/**
 * Loading starting while the toggle has focus keeps focus on it: the toggle stays and
 * shows the spinner, rather than unmounting and dropping focus to the page.
 */
export const FocusStaysWhenLoadingStarts: Story = {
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

/** A controlled toggle reports the press and waits for `visible`, so the app can hide the password again. */
export const VisibilityCanBeControlled: Story = {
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

/** In right to left the label starts at the right and the toggle sits at the field's left end. */
export const RightToLeft: Story = {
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
