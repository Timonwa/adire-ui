import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Button } from "@/ui/base/button";
import { EmptyState } from "@/ui/components/empty-state";
import { LIVE_LEVELS, RADIUS_STEPS, SIZES } from "@/lib/utils/scales";
import { STATE_VARIANTS } from "@/ui/components/state-shared";

const meta = {
  title: "Components/Feedback/EmptyState",
  component: EmptyState,
  args: {
    /* The component's own defaults, spelled out so the controls show them. */
    title: "Nothing to show yet",
    description: "Anything added will appear here.",
    size: "md",
    variant: "plain",
    live: "off",
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    size: {
      control: "select",
      options: [...SIZES],
    },
    variant: {
      control: "inline-radio",
      options: [...STATE_VARIANTS],
    },
    radius: {
      control: "select",
      options: [...RADIUS_STEPS],
      description: "Applies to the outline and dashed variants",
    },
    live: {
      control: "inline-radio",
      options: [...LIVE_LEVELS],
      description: "Announcement behaviour when the panel appears",
    },
    headingLevel: { control: "select", options: [undefined, 2, 3, 4, 5, 6] },
    icon: { control: false, description: "Icon inside the badge, or false" },
    media: { control: false, description: "Replaces the badge entirely" },
    actions: { control: false },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

/** What the component ships: an icon and wording, with nothing of your own. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Nothing to show yet")).toBeVisible();
    /* Plain text by default — no heading is added to the page outline. */
    await expect(canvas.queryByRole("heading")).toBeNull();
  },
};

/**
 * Name what is missing and match the icon to it — the shipped wording and inbox
 * can't know your domain. Any Lucide path works; the badge sets its tone and size.
 */
export const CustomMessageAndIcon: Story = {
  args: {
    title: "No matches",
    description: "Try a shorter search, or clear the filters.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m21 21-4.34-4.34" />
        <circle cx="11" cy="11" r="8" />
      </svg>
    ),
  },
};

/** Give the reader the one action that fills the emptiness. */
export const WithAction: Story = {
  args: {
    actions: (
      <>
        <Button>Add item</Button>
        <Button variant="ghost" tone="neutral">
          Import
        </Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Add item" }),
    ).toBeVisible();
  },
};

/**
 * `headingLevel` puts the title in the page outline — the list of headings a
 * screen-reader user jumps between. Set it when the panel *is* the page or the
 * section, with nothing else heading it: an empty inbox route, a whole dashboard
 * tile. Leave it off inside a section that already has a heading, or every empty
 * list in a dashboard adds another "Nothing to show yet" to that outline.
 */
export const TitleInThePageOutline: Story = {
  args: { headingLevel: 3 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { level: 3, name: "Nothing to show yet" }),
    ).toBeVisible();
  },
};

/** Without the badge, for an empty region small enough that an icon would crowd it. */
export const WithoutBadge: Story = {
  args: { icon: false },
};

/**
 * A bordered box, so the empty region still reads as the shape of the thing that will
 * fill it.
 */
export const Outlined: Story = {
  args: { variant: "outline" },
};

/** A dashed box reads as a placeholder waiting to be filled. */
export const DashedBox: Story = {
  args: { variant: "dashed" },
};

/**
 * Set `live` when the panel replaces content after a fetch — the reader needs to
 * hear that the search returned nothing, not sit in silence.
 */
export const AnnouncedWhenItReplacesContent: Story = {
  args: { live: "polite" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Nothing to show yet",
    );
  },
};

/** Icon, text and padding together. Match the region the panel is standing in for. */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ display: "grid", gap: "0.375rem" }}>
          <p className="font-semibold text-muted">size={size}</p>
          <EmptyState {...args} size={size} variant="outline" />
        </div>
      ))}
    </div>
  ),
};

/** Rounding of the box, so a panel matches the card or table it stands in for. */
export const Radii: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))",
      }}
    >
      {RADIUS_STEPS.map((radius) => (
        <EmptyState
          {...args}
          key={radius}
          radius={radius}
          variant="outline"
          title={`radius=${radius}`}
          description={undefined}
        />
      ))}
    </div>
  ),
};
