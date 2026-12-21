import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Separator } from "@/ui/base/separator";

const meta = {
  title: "Base/Display/Separator",
  component: Separator,
  args: {
    orientation: "horizontal",
  },
  argTypes: {
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
    },
    decorative: {
      control: "boolean",
      description:
        "Visual only (hidden from AT) vs a real separator role; ignored when label is set",
    },
    label: { control: "text", description: 'Centered text — the "OR" divider' },
  },
  render: (args) => (
    <div style={{ width: "18rem" }}>
      <p>Sign in with your email and password.</p>
      <Separator {...args} className="my-4" />
      <p>Or continue with a provider.</p>
    </div>
  ),
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A plain rule between two blocks of content. */
export const Default: Story = {};

/**
 * A rule with words in it — the "OR" between two ways of signing in. The text is real
 * content, so it stays readable to assistive tech.
 */
export const Labeled: Story = {
  args: { label: "OR" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /* getByText ignores aria-hidden, so assert the ROLE: a labeled divider
		   carries visible text and must not be hidden from assistive tech. */
    await expect(canvas.getByRole("separator", { name: "OR" })).toBeVisible();
  },
};

/** Vertical — dividing inline items like toolbar groups. */
export const Vertical: Story = {
  render: (args) => (
    <div
      style={{
        display: "flex",
        gap: "0.75rem",
        alignItems: "center",
        height: "2rem",
      }}
    >
      <span>Cut</span>
      <Separator {...args} orientation="vertical" />
      <span>Copy</span>
      <Separator {...args} orientation="vertical" />
      <span>Paste</span>
    </div>
  ),
};

/** Meaningful structure — decorative=false exposes the separator role. */
export const AnnouncedAsSeparator: Story = {
  args: { decorative: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("separator")).toBeVisible();
  },
};

/* ── Accessibility ────────────────────────────────────────────────────────────
   Stories the component's props do not drive: they assert its assistive-technology
   and keyboard behaviour, setting only what that behaviour needs in order to happen
   — a spy, or the data it operates on. A story that sets a prop in order to show
   that prop is a variation and belongs above, whatever else it demonstrates.
   ────────────────────────────────────────────────────────────────────────── */

/** Decorative (default) — invisible to assistive tech. */
export const Decorative: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("separator")).not.toBeInTheDocument();
  },
};
