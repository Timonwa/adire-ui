import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Kbd } from "@/ui/base/kbd";

const meta = {
  title: "Base/Display/Kbd",
  component: Kbd,
  args: { children: "Enter" },
  argTypes: {
    children: {
      control: "text",
      description: "The key's name or symbol, such as `Enter` or `⌘`",
    },
    label: {
      control: "text",
      description:
        "The words a screen reader says in place of the key's symbol, such as `Command` for ⌘",
    },
  },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One key, drawn as a keycap. */
export const Default: Story = {};

/** A shortcut: keycaps inside an outer `<kbd>`, which is how HTML marks a key combination. */
export const Shortcut: Story = {
  render: () => (
    <p>
      Press{" "}
      <kbd>
        <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
      </kbd>{" "}
      to search the patterns.
    </p>
  ),
};

/** A symbol with `label`, so a screen reader says "Command" in place of the symbol. */
export const KeySymbol: Story = {
  args: { children: "⌘", label: "Command" },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behavior, setting only what that behavior needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** With `label`, the symbol is hidden from screen readers and the label is read in its place. */
export const LabelReplacesTheSymbol: Story = {
  args: { children: "⌘", label: "Command" },
  play: async ({ canvasElement }) => {
    const kbd = canvasElement.querySelector('[data-slot="kbd"]');
    await expect(kbd).not.toBeNull();
    const symbol = within(kbd as HTMLElement).getByText("⌘");
    await expect(symbol).toHaveAttribute("aria-hidden", "true");
    await expect(within(kbd as HTMLElement).getByText("Command")).toHaveClass(
      "sr-only",
    );
  },
};

/** Without `label`, the key's text is read as it is, with nothing hidden. */
export const TextIsReadAsIs: Story = {
  play: async ({ canvasElement }) => {
    const kbd = canvasElement.querySelector('[data-slot="kbd"]');
    await expect(kbd).toHaveTextContent(/^Enter$/);
    await expect(kbd?.querySelector("[aria-hidden]")).toBeNull();
  },
};

/** In a shortcut, only the keys are drawn as keycaps; the outer `<kbd>` that groups them isn't. */
export const ShortcutDrawsOnlyTheKeys: Story = {
  render: () => (
    <p>
      <kbd data-testid="combination">
        <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
      </kbd>
    </p>
  ),
  play: async ({ canvasElement }) => {
    const combination = canvasElement.querySelector(
      '[data-testid="combination"]',
    )!;
    const key = canvasElement.querySelector('[data-slot="kbd"]')!;
    await expect(getComputedStyle(combination).borderTopWidth).toBe("0px");
    await expect(getComputedStyle(key).borderTopWidth).not.toBe("0px");
  },
};

/** In right to left, the keys of a shortcut keep their order and read from the right. */
export const RightToLeft: Story = {
  globals: { dir: "rtl" },
  render: () => (
    <p>
      <kbd>
        <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
      </kbd>
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const [ctrl, k] = Array.from(
      canvasElement.querySelectorAll('[data-slot="kbd"]'),
    );
    await expect(ctrl!.getBoundingClientRect().left).toBeGreaterThan(
      k!.getBoundingClientRect().right,
    );
  },
};
