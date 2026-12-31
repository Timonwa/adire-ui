import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { SKELETON_SHAPES, Skeleton } from "@/ui/base/skeleton";
import { RADIUS_STEPS } from "@/lib/utils/scales";

const meta = {
  title: "Base/Feedback/Skeleton",
  component: Skeleton,
  argTypes: {
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "The placeholder's corners, in place of the shape's own",
    },
    animated: {
      control: "boolean",
      description: "Whether the shimmer moves",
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
        'With `shape="text"`, the number of lines to stack, the last one shorter',
    },
  },
  render: (args) => <Skeleton {...args} className="h-24 w-64" />,
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A single placeholder bone. Compose several to trace the shape of what is coming. */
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

/** Each shape: a circle, a box and lines of text. */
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

/** Every bone is hidden from assistive technology, so a screen reader reads nothing. */
export const NamesNothingToAScreenReader: Story = {
  tags: ["behavior", "!autodocs"],
  render: (args) => (
    <div data-testid="bones" style={{ width: "10rem" }}>
      <Skeleton {...args} shape="text" lines={3} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bones = within(canvasElement).getByTestId("bones");
    await expect(bones.firstElementChild).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    /* Nothing in it can be reached by role either. */
    await expect(within(bones).queryAllByRole("generic")).toHaveLength(0);
  },
};

/** The placeholders are hidden from a screen reader, and the region around them is marked busy instead. */
export const NamesHideThePlaceholdersInABusyRegion: Story = {
  ...CardPlaceholder,
  tags: ["behavior", "!autodocs"],
  play: async ({ canvasElement }) => {
    /* Bones are invisible to AT — the region announces busy instead. */
    await expect(
      canvasElement.querySelectorAll('[aria-hidden="true"]').length,
    ).toBeGreaterThan(0);
    await expect(
      canvasElement.querySelector('[aria-busy="true"]'),
    ).toBeTruthy();
  },
};

/**
 * While loading, the wrapped content is in the page but invisible and hidden from screen
 * readers; once loading ends, the content shows and the placeholder is gone.
 */
export const StatesLoadingSwapsToContent: Story = {
  tags: ["behavior", "!autodocs"],
  render: function Render() {
    const [loading, setLoading] = useState(true);
    return (
      <div>
        <button type="button" onClick={() => setLoading(false)}>
          Finish loading
        </button>
        <Skeleton loading={loading}>
          <p>Indigo cloth, 4 yards</p>
        </Skeleton>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Indigo cloth, 4 yards")).not.toBeVisible();
    await expect(
      canvasElement.querySelector('[data-slot="skeleton"]'),
    ).not.toBeNull();
    await userEvent.click(
      canvas.getByRole("button", { name: "Finish loading" }),
    );
    await expect(canvas.getByText("Indigo cloth, 4 yards")).toBeVisible();
    await expect(
      canvasElement.querySelector('[data-slot="skeleton"]'),
    ).toBeNull();
  },
};

/** `animated={false}` stops the shimmer. */
export const StatesStillHasNoAnimation: Story = {
  tags: ["behavior", "!autodocs"],
  args: { animated: false, className: "h-16 w-40" },
  play: async ({ canvasElement }) => {
    const placeholder = canvasElement.querySelector('[data-slot="skeleton"]');
    await expect(
      getComputedStyle(placeholder ?? document.body).animationName,
    ).toBe("none");
  },
};

/** In right-to-left the shorter last line of text sits at the right, where lines start. */
export const RightToLeft: Story = {
  tags: ["behavior", "!autodocs"],
  globals: { dir: "rtl" },
  render: (args) => (
    <div style={{ width: "10rem" }}>
      <Skeleton {...args} shape="text" lines={3} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dir).toBe("rtl");
    const block = canvasElement.querySelector('[data-slot="skeleton"]')!;
    const outer = block.getBoundingClientRect();
    const last = block.lastElementChild!.getBoundingClientRect();
    await expect(last.width).toBeLessThan(outer.width);
    await expect(Math.abs(last.right - outer.right)).toBeLessThan(1);
  },
};
