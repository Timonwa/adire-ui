import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PasswordInput } from "@/ui/components/password-input";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Components/Forms/PasswordInput",
  component: PasswordInput,
  args: {
    label: "Password",
    placeholder: "Enter your password",
    autoComplete: "current-password",
    size: "md",
    onChange: fn(),
  },
  argTypes: {
    label: {
      control: "text",
      description: "Visible label; omit + aria-label for bare fields",
    },
    description: {
      control: "text",
      description: "Muted helper line under the field",
    },
    error: {
      control: "text",
      description: "Error message — aria-invalid + danger styling",
    },
    size: {
      control: "select",
      options: [...SIZES],
      description: "Field height (Input's ladder)",
    },
    loading: {
      control: "boolean",
      description: "Spinner in place of the toggle",
    },
    toggleLabel: { control: "text", description: "Name of the reveal toggle" },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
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

/** The message is announced and the field is marked invalid. */
export const WithError: Story = {
  args: { error: "That password is too short.", defaultValue: "abc" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Password")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "That password is too short.",
    );
  },
};

/** Being checked: the toggle gives way to a spinner and the field says it is busy. */
export const Loading: Story = {
  args: { loading: true, defaultValue: "correct horse" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Password")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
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

/** Bare field — no visible label, named via aria-label. */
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
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "That password is too short.",
    );
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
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
