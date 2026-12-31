import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import { Code } from "@/ui/base/code";
import { CopyButton } from "@/ui/base/copy-button";
import { SIZES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Forms/CopyButton",
  component: CopyButton,
  args: { value: "npx adire-ui add tag", onCopy: fn() },
  argTypes: {
    value: { control: "text", description: "The text copied to the clipboard" },
    labels: {
      control: false,
      description: "Your own words for the button before and after a copy",
    },
    onCopy: {
      control: false,
      description: "Called with the text after it's copied",
    },
    resetAfter: {
      control: "number",
      description: "How long the button shows `Copied`, in milliseconds",
    },
  },
  /* The clipboard needs a permission the test browser doesn't grant, so it's stubbed. */
  beforeEach: () => {
    if (!navigator.clipboard) return;
    const spy = spyOn(navigator.clipboard, "writeText").mockResolvedValue(
      undefined,
    );
    return () => spy.mockRestore();
  },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Copies a command, beside it. */
export const Default: Story = {
  render: (args) => (
    <p style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <Code>{args.value}</Code>
      <CopyButton {...args} />
    </p>
  ),
};

/** Each size, matching Button's steps. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {SIZES.map((size) => (
        <div
          key={size}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{size}</p>
          <CopyButton {...args} size={size} />
        </div>
      ))}
    </div>
  ),
};

/** Words that say what's copied, such as "Copy the command". */
export const WithYourOwnLabels: Story = {
  args: { labels: { copy: "Copy the command", copied: "Command copied" } },
};

/** `className` styles the button, here with a gradient circle. */
export const CustomClasses: Story = {
  args: {
    className:
      "rounded-full border-0 bg-linear-to-r from-violet-700 to-fuchsia-700 text-white hover:text-white",
  },
};

/** A press copies the value, shows "Copied" with a check, announces it, then goes back. */
export const ActionsCopyTheValue: Story = {
  tags: ["behavior", "!autodocs"],
  args: { resetAfter: 300 },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent(/^$/);
    await expect(args.onCopy).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Copy" }));
    await expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      "npx adire-ui add tag",
    );
    await expect(args.onCopy).toHaveBeenCalledWith("npx adire-ui add tag");
    await expect(canvas.getByRole("button", { name: "Copied" })).toBeVisible();
    await expect(status).toHaveTextContent("Copied");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Copy" })).toBeVisible(),
    );
  },
};

/** A refused clipboard leaves the button as it was and reports nothing. */
export const ActionsRefusedClipboardChangesNothing: Story = {
  tags: ["behavior", "!autodocs"],
  beforeEach: () => {
    if (!navigator.clipboard) return;
    const spy = spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new Error("denied"),
    );
    return () => spy.mockRestore();
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Copy" }));
    await expect(canvas.getByRole("button", { name: "Copy" })).toBeVisible();
    await expect(args.onCopy).not.toHaveBeenCalled();
    await expect(canvas.getByRole("status")).toHaveTextContent(/^$/);
  },
};

/** Tab reaches it and Enter copies. */
export const KeyboardCopies: Story = {
  tags: ["behavior", "!autodocs"],
  play: async ({ args, canvasElement }) => {
    await userEvent.tab();
    await expect(
      within(canvasElement).getByRole("button", { name: "Copy" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onCopy).toHaveBeenCalledTimes(1);
  },
};
