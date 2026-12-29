import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import { CopyButton } from "@/ui/base/copy-button";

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
      <code>{args.value}</code>
      <CopyButton {...args} />
    </p>
  ),
};

/** Words that say what's copied, such as "Copy the command". */
export const OwnLabels: Story = {
  args: { labels: { copy: "Copy the command", copied: "Command copied" } },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** A press copies the value, shows "Copied" with a check, announces it, then goes back. */
export const CopiesAndAnnounces: Story = {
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
export const RefusedClipboardChangesNothing: Story = {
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
  play: async ({ args, canvasElement }) => {
    await userEvent.tab();
    await expect(
      within(canvasElement).getByRole("button", { name: "Copy" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onCopy).toHaveBeenCalledTimes(1);
  },
};

/** In right to left the button sits at the end of the row, on the left. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: (args) => (
    <p style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
      <code>{args.value}</code>
      <CopyButton {...args} />
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const button = within(canvasElement).getByRole("button", { name: "Copy" });
    const code = canvasElement.querySelector("code")!;
    await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(
      code.getBoundingClientRect().left,
    );
  },
};
