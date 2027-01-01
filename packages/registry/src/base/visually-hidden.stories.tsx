import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { Link } from "@/ui/base/link";
import { VisuallyHidden } from "@/ui/base/visually-hidden";

const meta = {
  title: "Base/Display/VisuallyHidden",
  component: VisuallyHidden,
  args: { children: "Opens in a new tab" },
  argTypes: {
    children: {
      control: "text",
      description: "The content screen readers read but nobody sees",
    },
    focusable: {
      control: "boolean",
      description:
        "Shows the content while something inside it has focus, such as a link only keyboard users reach",
    },
  },
} satisfies Meta<typeof VisuallyHidden>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Words that finish an icon's meaning: hidden on screen, read by screen readers. */
export const Default: Story = {
  render: (args) => (
    <Button>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" />
      </svg>
      <VisuallyHidden {...args}>Add a pattern</VisuallyHidden>
    </Button>
  ),
};

/** With `focusable`, a link inside shows while it has keyboard focus. */
export const Focusable: Story = {
  args: { focusable: true },
  render: (args) => (
    <VisuallyHidden {...args}>
      <Link href="#price-list">Skip to the price list</Link>
    </VisuallyHidden>
  ),
};

/** The hidden words name the button, and take no space on screen. */
export const NamesTheControl: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <button type="button">
      +<VisuallyHidden>Add a pattern</VisuallyHidden>
    </button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: /Add a pattern$/ }),
    ).toBeVisible();
    const hidden = canvasElement.querySelector(
      '[data-slot="visually-hidden"]',
    )!;
    await expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};

/** A focusable one shows on keyboard focus and hides again once focus leaves. */
export const FocusShowsIt: Story = {
  tags: ["behavior", "!autodocs"],
  render: () => (
    <>
      <VisuallyHidden focusable>
        <a href="#price-list">Skip to the price list</a>
      </VisuallyHidden>
      <button type="button">After</button>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hidden = canvasElement.querySelector(
      '[data-slot="visually-hidden"]',
    )!;
    await expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await userEvent.tab();
    await expect(canvas.getByRole("link")).toHaveFocus();
    await expect(hidden.getBoundingClientRect().width).toBeGreaterThan(1);
    await userEvent.tab();
    await expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};
