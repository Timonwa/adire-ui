import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Spinner } from "@/ui/base/spinner";
import { SIZES, TONES } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/Spinner",
  component: Spinner,
  args: {
    tone: "primary",
    size: "md",
  },
  argTypes: {
    tone: {
      control: "select",
      options: [
        "auto",
        "primary",
        "secondary",
        "neutral",
        "success",
        "warning",
        "danger",
        "info",
      ],
      description:
        "current inherits the surrounding text color (embedding default)",
    },
    size: {
      control: "select",
      options: [...SIZES],
    },
    label: {
      control: "text",
      description: "Announce the wait (role=status); omit when embedded",
    },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The bare spinner. On its own it is decoration — pass a label, or put it in a region
 * that announces the wait.
 */
export const Default: Story = {};

/** Standalone with a label — announced as a status region. */
export const Labeled: Story = {
  args: { label: "Loading results" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* A live region announces its CONTENT, not a name — the sr-only text is
		   what assistive tech reads when the spinner appears. */
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Loading results",
    );
  },
};

/** Every tone, plus current inheriting from a colored parent. */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      {TONES.map((tone) => (
        <Spinner {...args} key={tone} tone={tone} />
      ))}
      <span style={{ color: "var(--color-accent-strong)" }}>
        <Spinner {...args} tone="auto" />
      </span>
    </div>
  ),
};

/** Diameter and stroke together, so the circle stays even at every step. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      {SIZES.map((size) => (
        <Spinner {...args} key={size} size={size} />
      ))}
    </div>
  ),
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Unlabeled — decorative, invisible to assistive tech (the embedded case). */
export const Decorative: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("status")).not.toBeInTheDocument();
  },
};
