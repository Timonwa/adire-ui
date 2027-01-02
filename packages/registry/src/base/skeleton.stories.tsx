import type { Meta, StoryObj } from "@storybook/react-vite";
import { SKELETON_SHAPES, Skeleton } from "@/ui/base/skeleton";
import { RADIUS_STEPS } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/Skeleton",
  component: Skeleton,
  argTypes: {
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description:
        "The placeholder's corners, in place of the ones its shape comes with",
    },
    animated: {
      control: "boolean",
      description:
        "Whether the shimmer moves; under reduced motion it holds still either way",
    },
    loading: {
      control: "boolean",
      description:
        "With children, shows the placeholder in their shape while true, then the children",
    },
    shape: {
      control: "select",
      options: [...SKELETON_SHAPES],
      description:
        "The placeholder's shape; size `circle` and `rect` with `className`",
    },
    lines: {
      control: "number",
      description:
        'With `shape="text"`, the number of lines to stack; the last one is shorter',
    },
  },
  render: (args) => <Skeleton {...args} className="h-24 w-64" />,
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One placeholder. Put several together to match the shape of the content that's coming. */
export const Default: Story = {};

/** The corners, from square to round. */
export const Radii: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
      {RADIUS_STEPS.map((radius) => (
        <div
          key={radius}
          style={{
            display: "grid",
            gap: "0.375rem",
            justifyItems: "center",
            alignContent: "end",
          }}
        >
          <p className="text-sm text-muted">{radius}</p>
          <Skeleton {...args} radius={radius} className="size-16" />
        </div>
      ))}
    </div>
  ),
};

/** Each shape: a circle, a rectangle, and lines of text. */
export const Shapes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Skeleton {...args} shape="circle" className="size-12" />
      <Skeleton {...args} shape="rect" className="h-16 w-28" />
      <div style={{ width: "10rem" }}>
        <Skeleton {...args} shape="text" lines={3} />
      </div>
    </div>
  ),
};

/** A still placeholder, with the shimmer turned off. */
export const WithoutTheShimmer: Story = {
  args: { animated: false },
};

/** A loading card built from several placeholders, inside a region marked `aria-busy`. */
export const CardPlaceholder: Story = {
  render: () => (
    <div
      aria-busy="true"
      style={{
        display: "flex",
        gap: "0.75rem",
        width: "20rem",
        alignItems: "flex-start",
      }}
    >
      <Skeleton shape="circle" className="size-10 shrink-0" />
      <div style={{ flex: 1, display: "grid", gap: "0.5rem" }}>
        <Skeleton shape="text" className="w-2/5" />
        <Skeleton shape="text" lines={2} />
      </div>
    </div>
  ),
};

/** Wrapped around the real content: the placeholder takes its exact shape while loading. */
export const WrapsContent: Story = {
  args: { loading: true },
  render: (args) => (
    <Skeleton {...args} className="w-fit">
      <p style={{ padding: "0.5rem 1rem" }}>Indigo cloth, 4 yards</p>
    </Skeleton>
  ),
};

/** `className` styles the placeholder, here with a gradient. */
export const CustomClasses: Story = {
  render: (args) => (
    <Skeleton
      {...args}
      className="h-24 w-64 bg-linear-to-r! from-violet-300 via-fuchsia-200 to-violet-300 dark:from-violet-800 dark:via-fuchsia-900 dark:to-violet-800"
    />
  ),
};
